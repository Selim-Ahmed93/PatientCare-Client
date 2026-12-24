import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BadgeCheck,
  HeartPulse,
  ShieldCheck,
  Video,
} from "lucide-react";

import { DoctorSearchForm } from "@/components/doctors/doctor-search-form";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const heroHighlights = [
  { icon: ShieldCheck, label: "Verified doctor profiles" },
  { icon: BadgeCheck, label: "Clear consultation fees" },
  { icon: Video, label: "Online & in-person options" },
];

function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-lg">
      <div
        aria-hidden="true"
        className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-br from-primary/15 via-sky-200/40 to-transparent blur-2xl"
      />
      <div className="relative rounded-[2rem] border border-white/70 bg-white/90 p-3 shadow-[0_30px_70px_-30px_rgba(15,118,110,0.4)] backdrop-blur-sm sm:p-4">
        <div className="relative overflow-hidden rounded-[1.5rem] bg-teal-950">
          <div className="relative aspect-[3/2] w-full">
            <Image
              src="/images/homepage/doctor-patient-consultation.webp"
              alt="A doctor reviewing a printed care plan with a patient during an in-person consultation"
              fill
              sizes="(max-width: 640px) calc(100vw - 56px), 480px"
              className="object-cover"
              preload
              fetchPriority="high"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-teal-950/85 via-teal-950/20 to-teal-950/10"
            />

            <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-3 p-4 sm:p-5">
              <span className="inline-flex items-center gap-2 rounded-full bg-teal-950/45 px-3 py-1.5 text-xs font-medium text-white ring-1 ring-white/25 backdrop-blur-md">
                <ShieldCheck aria-hidden="true" className="size-3.5" />
                Care made clearer
              </span>
              <span
                aria-hidden="true"
                className="flex size-10 items-center justify-center rounded-2xl bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-md"
              >
                <HeartPulse className="size-5" />
              </span>
            </div>

            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
              <p className="inline-flex items-center gap-2 rounded-full bg-teal-950/55 px-3 py-1.5 text-xs font-medium text-white ring-1 ring-white/15 backdrop-blur-sm">
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full bg-emerald-300"
                />
                Connected care, in one place
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 px-1.5 pb-1 pt-3 sm:px-2 sm:pb-1.5 sm:pt-3.5">
          <div className="rounded-2xl bg-accent/55 p-3.5 ring-1 ring-primary/10">
            <BadgeCheck className="size-5 text-primary" />
            <p className="mt-2 text-xs font-semibold text-foreground">
              Verified profiles
            </p>
            <p className="mt-0.5 text-[11px] leading-4 text-muted-foreground">
              Approved specialists
            </p>
          </div>
          <div className="rounded-2xl bg-secondary/60 p-3.5 ring-1 ring-sky-200/60">
            <Video className="size-5 text-sky-600" />
            <p className="mt-2 text-xs font-semibold text-foreground">
              Flexible visits
            </p>
            <p className="mt-0.5 text-[11px] leading-4 text-muted-foreground">
              Online or in-person
            </p>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-5 -left-2 hidden items-center gap-2 rounded-2xl border border-border/70 bg-white px-3.5 py-2.5 text-xs font-semibold text-foreground shadow-lg sm:flex">
        <span aria-hidden="true" className="size-2 rounded-full bg-emerald-500" />
        Real profiles, updated from the catalog
      </div>
    </div>
  );
}

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden border-b border-border/60 bg-gradient-to-br from-accent/60 via-background to-secondary/70"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(15,118,110,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,118,110,0.05)_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
        <div className="absolute -left-24 top-10 size-72 rounded-full bg-teal-300/20 blur-3xl" />
        <div className="absolute -right-20 top-0 size-96 rounded-full bg-sky-300/25 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 size-72 rounded-full bg-emerald-200/20 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 md:pb-20 md:pt-20 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-primary shadow-xs backdrop-blur">
              <span className="flex size-5 items-center justify-center rounded-full bg-primary/10">
                <HeartPulse aria-hidden="true" className="size-3.5" />
              </span>
              Healthcare, simplified.
            </span>

            <h1
              id="hero-heading"
              className="mt-5 font-heading text-4xl font-bold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-6xl"
            >
              Find trusted doctors for every stage of your health.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
              Search verified specialists by department and city, compare real
              profiles, consultation fees, and experience — then connect with
              the right doctor for your needs.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/doctors"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-11 rounded-xl px-5 text-sm font-semibold shadow-sm shadow-primary/20 hover:bg-primary/90"
                )}
              >
                Find a Doctor
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link
                href="#departments"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-11 rounded-xl border-border bg-white/80 px-5 text-sm font-semibold text-foreground hover:bg-white"
                )}
              >
                Explore Departments
              </Link>
            </div>

            <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2.5 text-sm text-muted-foreground">
              {heroHighlights.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-2">
                  <Icon aria-hidden="true" className="size-4 text-primary" />
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          </div>

          <HeroVisual />
        </div>

        <div className="relative z-10 mt-12 md:mt-14">
          <DoctorSearchForm />
        </div>
      </div>
    </section>
  );
}
