import {
  CalendarCheck2,
  ClipboardCheck,
  Search,
} from "lucide-react";

import { SectionHeading } from "@/components/shared/section-heading";

const steps = [
  {
    number: "01",
    icon: Search,
    title: "Search by need",
    description:
      "Use keywords, a department, or your city to narrow down verified specialists who fit what you are looking for.",
  },
  {
    number: "02",
    icon: ClipboardCheck,
    title: "Compare verified profiles",
    description:
      "Review qualifications, experience, consultation modes, fees, and patient ratings before choosing a doctor.",
  },
  {
    number: "03",
    icon: CalendarCheck2,
    title: "Connect with confidence",
    description:
      "Create your account to book a consultation and manage your care journey with PatientCare.",
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="scroll-mt-24 bg-background py-20 md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          titleId="how-it-works-heading"
          eyebrow="Simple by design"
          title="How PatientCare works"
          description="From your first search to your next appointment, finding the right care takes just a few clear steps."
        />

        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map(({ number, icon: Icon, title, description }) => (
            <li
              key={number}
              className="relative flex flex-col rounded-2xl border border-border/80 bg-card p-6 shadow-xs"
            >
              <span
                aria-hidden="true"
                className="absolute right-6 top-5 font-heading text-4xl font-bold tracking-tight text-primary/10"
              >
                {number}
              </span>
              <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-primary ring-1 ring-primary/10">
                <Icon aria-hidden="true" className="size-6" />
              </span>
              <h3 className="mt-5 font-heading text-lg font-semibold text-foreground">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
