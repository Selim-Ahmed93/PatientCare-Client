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
  FieldHint,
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
  registerSchema,
  type RegisterFormValues,
} from "@/lib/auth-validation";

export function RegisterForm() {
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
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
    mode: "onTouched",
  });

  if (isPending) {
    return <AuthCardSkeleton />;
  }

  if (session && !completedAuth) {
    return <SignedInNotice user={session.user} redirectTo={redirectTo} />;
  }

  const onSubmit = async (values: RegisterFormValues) => {
    setFormError(null);

    try {
      const phone = values.phone.trim();
      const { data, error } = await authClient.signUp.email({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        ...(phone ? { phone } : {}),
      });

      if (error) {
        setFormError(getAuthErrorMessage(error, "register"));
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
      toast.success("Your PatientCare account is ready.");
      router.replace(redirectTo);
      router.refresh();
    } catch (error) {
      setFormError(getAuthErrorMessage(error, "register"));
    }
  };

  const loginHref = buildAuthHref("/login", redirectTo);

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
            htmlFor="register-name"
            className="block text-sm font-medium text-foreground"
          >
            Full name
          </label>
          <Input
            id="register-name"
            type="text"
            autoComplete="name"
            placeholder="Your full name"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "register-name-error" : undefined}
            className={authInputClassName}
            {...register("name")}
          />
          <FieldError id="register-name-error" message={errors.name?.message} />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="register-email"
            className="block text-sm font-medium text-foreground"
          >
            Email address
          </label>
          <Input
            id="register-email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "register-email-error" : undefined}
            className={authInputClassName}
            {...register("email")}
          />
          <FieldError
            id="register-email-error"
            message={errors.email?.message}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="register-phone"
            className="flex items-baseline justify-between gap-2 text-sm font-medium text-foreground"
          >
            <span>Phone number</span>
            <span className="text-xs font-normal text-muted-foreground">
              Optional
            </span>
          </label>
          <Input
            id="register-phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            placeholder="+1 555 123 4567"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={
              errors.phone ? "register-phone-error" : "register-phone-hint"
            }
            className={authInputClassName}
            {...register("phone")}
          />
          {errors.phone?.message ? (
            <FieldError
              id="register-phone-error"
              message={errors.phone.message}
            />
          ) : (
            <FieldHint id="register-phone-hint">
              Used for appointment updates. Include your country code.
            </FieldHint>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="register-password"
            className="block text-sm font-medium text-foreground"
          >
            Password
          </label>
          <PasswordInput
            id="register-password"
            autoComplete="new-password"
            placeholder="Create a password"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password
                ? "register-password-error"
                : "register-password-hint"
            }
            {...register("password")}
          />
          {errors.password?.message ? (
            <FieldError
              id="register-password-error"
              message={errors.password.message}
            />
          ) : (
            <FieldHint id="register-password-hint">
              6–128 characters with at least one uppercase and one lowercase
              letter.
            </FieldHint>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="register-confirm-password"
            className="block text-sm font-medium text-foreground"
          >
            Confirm password
          </label>
          <PasswordInput
            id="register-confirm-password"
            autoComplete="new-password"
            placeholder="Re-enter your password"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby={
              errors.confirmPassword
                ? "register-confirm-password-error"
                : undefined
            }
            {...register("confirmPassword")}
          />
          <FieldError
            id="register-confirm-password-error"
            message={errors.confirmPassword?.message}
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
              Creating your account...
            </>
          ) : (
            <>
              Create account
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
            or sign up with
          </span>
        </div>
      </div>

      <GoogleSignInButton
        redirectTo={redirectTo}
        label="Sign up with Google"
        disabled={isSubmitting}
        onStart={() => setFormError(null)}
        onError={setFormError}
      />

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={loginHref}
          className="rounded-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
