import Image from "next/image";
import {
  Info,
  LockKeyhole,
  ReceiptText,
  ShieldCheck,
  Video,
} from "lucide-react";

import { SectionHeading } from "@/components/shared/section-heading";

const trustPoints = [
  {
    icon: ShieldCheck,
    title: "Verified public listings",
    description:
      "Every doctor shown in public search is approved, active, and listed under an active department.",
  },
  {
    icon: ReceiptText,
    title: "Transparent consultation details",
    description:
      "See consultation fees, experience, qualifications, clinic location, and consultation modes directly on each profile.",
  },
  {
    icon: Video,
    title: "Care that fits your routine",
    description:
      "Compare profiles that offer online consultations or in-person visits based on each doctor’s listed modes.",
  },
  {
    icon: LockKeyhole,
    title: "Privacy-conscious by design",
    description:
      "Patient accounts use secure authentication, and public listings only expose the profile details meant for patients.",
  },
];

export function TrustSection() {
  return (
    <section
      id="trust"
      aria-labelledby="trust-heading"
      className="scroll-mt-24 border-y border-border/60 bg-card py-20 md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <SectionHeading
              titleId="trust-heading"
              eyebrow="Built on trust"
              title="Clear, verified, and designed around you"
              description="PatientCare brings doctor information into one transparent place so you can make informed choices about your care."
              align="left"
            />
            <div className="mt-8 overflow-hidden rounded-2xl border border-border/80 bg-card shadow-xs">
              <div className="relative aspect-[16/9] w-full">
                <Image
                  src="/images/homepage/doctor-blood-pressure-check.webp"
                  alt="A doctor checking a patient's blood pressure during an in-person consultation"
                  fill
                  sizes="(max-width: 639px) calc(100vw - 32px), (max-width: 1023px) calc(100vw - 48px), 520px"
                  className="object-cover"
                />
              </div>
            </div>
            <div className="mt-5 flex gap-3 rounded-2xl border border-primary/15 bg-accent/50 p-4">
              <Info
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-primary"
              />
              <p className="text-sm leading-6 text-accent-foreground">
                PatientCare provides general health information for education
                only. Always consult a qualified healthcare professional for
                medical advice, diagnosis, or treatment.
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {trustPoints.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-2xl border border-border/80 bg-background/60 p-6"
              >
                <span className="flex size-11 items-center justify-center rounded-xl bg-white text-primary shadow-xs ring-1 ring-primary/10">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <h3 className="mt-4 font-heading text-base font-semibold text-foreground">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
