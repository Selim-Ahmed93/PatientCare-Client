import type { Metadata } from "next";
import { Suspense } from "react";

import { PaymentSuccess } from "@/components/payments/payment-success";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Payment Status",
  description:
    "Check the Backend-verified status of your PatientCare appointment payment after Stripe Checkout.",
};

function PaymentSuccessFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="mx-auto max-w-6xl"
    >
      <span className="sr-only">Checking your payment status...</span>
      <div aria-hidden="true">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="mt-3 h-8 w-64 max-w-full" />
        <Skeleton className="mt-3 h-4 w-96 max-w-full" />
        <Skeleton className="mt-6 h-28 w-full rounded-3xl bg-card" />
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-80 w-full rounded-3xl bg-card" />
          <Skeleton className="h-80 w-full rounded-3xl bg-card" />
        </div>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background pb-16 sm:pb-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] overflow-hidden border-b border-border/50 bg-gradient-to-br from-accent/60 via-background to-secondary/65"
      >
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(15,118,110,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,118,110,0.05)_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
        <div className="absolute -left-24 top-0 size-72 rounded-full bg-teal-300/20 blur-3xl" />
        <div className="absolute -right-20 top-0 size-96 rounded-full bg-sky-300/25 blur-3xl" />
      </div>

      <main className="relative mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 lg:pt-10">
        <Suspense fallback={<PaymentSuccessFallback />}>
          <PaymentSuccess />
        </Suspense>
      </main>
    </div>
  );
}
