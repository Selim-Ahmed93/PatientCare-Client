"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { AuthCardSkeleton } from "@/components/auth/auth-card-skeleton";
import {
  FieldError,
  FormAlert,
  authInputClassName,
} from "@/components/auth/form-field";
import { PasswordInput } from "@/components/auth/password-input";
import { SignedInNotice } from "@/components/auth/signed-in-notice";
import { GoogleSignInButton } from "@/components/auth/social-auth-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { isAccountActive } from "@/lib/auth-display";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import {
  buildAuthHref,
  getSafeRedirectPath,
} from "@/lib/auth-redirect";
import {
  loginSchema,
  type LoginFormValues,
} from "@/lib/auth-validation";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = getSafeRedirectPath(searchParams.get("redirect"));

  const { data: session, isPending } = authClient.useSession();
  const [completedAuth, setCompletedAuth] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
    mode: "onTouched",
  });

  if (isPending) {
    return <AuthCardSkeleton />;
  }

  if (session && !completedAuth) {
    return <SignedInNotice user={session.user} redirectTo={redirectTo} />;
  }

  const onSubmit = async (values: LoginFormValues) => {
    setFormError(null);

    try {
      const { data, error } = await authClient.signIn.email({
        email: values.email.trim(),
        password: values.password,
        rememberMe: true,
      });

      if (error) {
        setFormError(getAuthErrorMessage(error, "login"));
        return;
      }

      if (data && !isAccountActive(data.user)) {
        await authClient.signOut();
        setFormError(
          "Your account is inactive or suspended. Please contact support for help."
        );
        return;
      }

      setCompletedAuth(true);
      toast.success("Welcome back! You are signed in.");
      router.replace(redirectTo);
      router.refresh();
    } catch (error) {
      setFormError(getAuthErrorMessage(error, "login"));
    }
  };

  const registerHref = buildAuthHref("/register", redirectTo);

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        onChange={() => {
          if (formError) {
            setFormError(null);
          }
        }}
        className="space-y-4"
      >
        {formError ? <FormAlert message={formError} /> : null}

        <div className="space-y-1.5">
          <label
            htmlFor="login-email"
            className="block text-sm font-medium text-foreground"
          >
            Email address
          </label>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            className={authInputClassName}
            {...register("email")}
          />
          <FieldError id="login-email-error" message={errors.email?.message} />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="login-password"
            className="block text-sm font-medium text-foreground"
          >
            Password
          </label>
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
            placeholder="Enter your password"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password ? "login-password-error" : undefined
            }
            {...register("password")}
          />
          <FieldError
            id="login-password-error"
            message={errors.password?.message}
          />
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="h-11 w-full rounded-xl text-sm font-semibold shadow-sm shadow-primary/20 hover:bg-primary/90"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle
                aria-hidden="true"
                className="size-4 animate-spin"
              />
              Signing in...
            </>
          ) : (
            <>
              Sign in
              <ArrowRight aria-hidden="true" className="size-4" />
            </>
          )}
        </Button>
      </form>

      <div className="relative">
        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-center"
        >
          <span className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-white px-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            or continue with
          </span>
        </div>
      </div>

      <GoogleSignInButton
        redirectTo={redirectTo}
        disabled={isSubmitting}
        onStart={() => setFormError(null)}
        onError={setFormError}
      />

      <p className="text-center text-sm text-muted-foreground">
        New to PatientCare?{" "}
        <Link
          href={registerHref}
          className="rounded-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
