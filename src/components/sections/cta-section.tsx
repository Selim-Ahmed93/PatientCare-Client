import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function CtaSection() {
  return (
    <section
      aria-labelledby="cta-heading"
      className="bg-background py-16 md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-700 via-teal-600 to-sky-600 px-6 py-12 text-center shadow-xl shadow-teal-900/15 sm:px-10 md:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
          >
            <div className="absolute -right-16 -top-20 size-64 rounded-full border-[28px] border-white/10" />
            <div className="absolute -bottom-24 -left-16 size-72 rounded-full border-[28px] border-white/10" />
          </div>

          <div className="relative mx-auto max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-teal-50 ring-1 ring-white/20">
              <ShieldCheck aria-hidden="true" className="size-3.5" />
              Verified care starts here
            </span>
            <h2
              id="cta-heading"
              className="mt-4 font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl"
            >
              Ready to find the right specialist?
            </h2>
            <p className="mt-3 text-base leading-7 text-teal-50/90">
              Browse verified doctor profiles by department and city, or create
              an account to start managing your care with PatientCare.
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/doctors"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-11 w-full rounded-xl bg-white px-5 text-sm font-semibold text-teal-800 hover:bg-teal-50 sm:w-auto"
                )}
              >
                Find a Doctor
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-11 w-full rounded-xl border-white/40 bg-white/10 px-5 text-sm font-semibold text-white hover:bg-white/20 hover:text-white sm:w-auto"
                )}
              >
                Create an Account
              </Link>
            </div>
            <p className="mt-5 text-xs text-teal-100/80">
              Already have an account?{" "}
              <Link
                href="/login"
                className="rounded-sm font-semibold text-white underline underline-offset-4 hover:text-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                Log in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
