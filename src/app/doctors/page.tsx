import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  ChevronRight,
  ReceiptText,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";

import { DoctorsCatalog } from "@/components/doctors/doctors-catalog";
import { DoctorsCatalogFallback } from "@/components/doctors/doctors-catalog-fallback";

export const metadata: Metadata = {
  title: "Find Verified Doctors & Specialists",
  description:
    "Search verified PatientCare doctors by specialty, department, consultation fee, and city. Compare profiles, experience, ratings, and consultation modes.",
};

export default function DoctorsPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border/60 bg-gradient-to-br from-accent/60 via-background to-secondary/70">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(15,118,110,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,118,110,0.05)_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
          <div className="absolute -left-24 top-0 size-72 rounded-full bg-teal-300/20 blur-3xl" />
          <div className="absolute -right-20 top-0 size-96 rounded-full bg-sky-300/25 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <li>
                <Link
                  href="/"
                  className="rounded-md transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="size-3.5" />
              </li>
              <li>
                <span aria-current="page" className="text-foreground">
                  Doctors
                </span>
              </li>
            </ol>
          </nav>

          <div className="mt-5 max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-primary shadow-xs backdrop-blur">
              <Stethoscope aria-hidden="true" className="size-3.5" />
              Verified specialist directory
            </span>
            <h1 className="mt-4 font-heading text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              Find the right doctor for your care
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              Search verified PatientCare specialists by specialty,
              department, consultation fee, and city, then compare clear
              profile details before you choose.
            </p>
          </div>

          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2.5 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <ShieldCheck
                aria-hidden="true"
                className="size-4 text-primary"
              />
              <span>Approved and active doctors only</span>
            </li>
            <li className="flex items-center gap-2">
              <ReceiptText
                aria-hidden="true"
                className="size-4 text-primary"
              />
              <span>Transparent consultation fees</span>
            </li>
          </ul>
        </div>
      </section>

      <section className="bg-background py-10 md:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Suspense fallback={<DoctorsCatalogFallback />}>
            <DoctorsCatalog />
          </Suspense>
        </div>
      </section>
    </>
  );
}
