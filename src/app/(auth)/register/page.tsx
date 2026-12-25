import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthCardSkeleton } from "@/components/auth/auth-card-skeleton";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Create account",
  description:
    "Create your PatientCare account to keep your appointments, preferred specialists, and care details in one secure place.",
};

export default function RegisterPage() {
  return (
    <AuthShell
      eyebrow="Get started"
      title="Create your PatientCare account"
      description="Join PatientCare to find verified specialists and keep your care details in one secure place."
    >
      <Suspense fallback={<AuthCardSkeleton />}>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
