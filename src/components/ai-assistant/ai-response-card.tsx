"use client";

import { useId } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BriefcaseMedical,
  Building2,
  CalendarClock,
  Clock,
  MapPin,
  ReceiptText,
  ShieldAlert,
  Star,
  Stethoscope,
  Video,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  formatConsultationMode,
  formatCurrency,
  formatExperience,
  formatLocation,
  formatRating,
} from "@/lib/format";
import { formatSlotDate, formatSlotTime } from "@/lib/slot-format";
import { cn } from "@/lib/utils";
import type {
  AiChatData,
  AiRecommendedDoctor,
  AiRecommendedSlot,
} from "@/types/ai";

function formatSlotStatus(status: string | null | undefined): string {
  const normalized = (status ?? "").trim().toUpperCase();

  if (!normalized) {
    return "Slot";
  }

  if (normalized === "AVAILABLE") {
    return "Available";
  }

  return normalized
    .toLowerCase()
    .split(/[_\s-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function getSlotTimeRange(slot: AiRecommendedSlot): string {
  const start = formatSlotTime(slot.startAt, slot.timeZone);
  const end = formatSlotTime(slot.endAt, slot.timeZone);

  if (start === "—" && end === "—") {
    return "Time unavailable";
  }

  return `${start} – ${end}`;
}

function RecommendedDoctorCard({
  doctor,
}: {
  doctor: AiRecommendedDoctor;
}) {
  const professionalTitle = doctor.professionalTitle?.trim();
  const specialization = doctor.specialization?.trim();
  const title =
    professionalTitle || specialization || "Recommended doctor";
  const subtitle =
    professionalTitle && specialization ? specialization : null;
  const clinicName = doctor.clinicName?.trim();
  const location = formatLocation(doctor.location ?? undefined);
  const hasExperience =
    typeof doctor.experienceYears === "number" &&
    Number.isFinite(doctor.experienceYears) &&
    doctor.experienceYears >= 0;
  const totalRatings = Number.isFinite(doctor.totalRatings)
    ? doctor.totalRatings
    : 0;
  const hasRating =
    totalRatings > 0 &&
    typeof doctor.averageRating === "number" &&
    Number.isFinite(doctor.averageRating);
  const doctorId = doctor.doctorId?.trim();

  return (
    <article className="flex h-full flex-col rounded-2xl border border-border/80 bg-white p-4 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h4
            className="truncate font-heading text-sm font-semibold text-foreground"
            title={title}
          >
            {title}
          </h4>
          {subtitle ? (
            <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-muted-foreground">
              {subtitle}
            </p>
          ) : null}
        </div>
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent text-primary ring-1 ring-primary/10"
        >
          <Stethoscope className="size-4" />
        </span>
      </div>

      <dl className="mt-4 space-y-2 text-xs">
        {clinicName ? (
          <div className="flex items-start gap-2">
            <Building2
              aria-hidden="true"
              className="mt-0.5 size-3.5 shrink-0 text-muted-foreground"
            />
            <div className="min-w-0">
              <dt className="sr-only">Clinic</dt>
              <dd className="line-clamp-1 text-foreground/90" title={clinicName}>
                {clinicName}
              </dd>
            </div>
          </div>
        ) : null}

        {location ? (
          <div className="flex items-start gap-2">
            <MapPin
              aria-hidden="true"
              className="mt-0.5 size-3.5 shrink-0 text-muted-foreground"
            />
            <div className="min-w-0">
              <dt className="sr-only">Location</dt>
              <dd
                className="line-clamp-1 text-foreground/90"
                title={location}
              >
                {location}
              </dd>
            </div>
          </div>
        ) : null}

        {hasExperience ? (
          <div className="flex items-start gap-2">
            <BriefcaseMedical
              aria-hidden="true"
              className="mt-0.5 size-3.5 shrink-0 text-muted-foreground"
            />
            <div>
              <dt className="sr-only">Experience</dt>
              <dd className="text-foreground/90">
                {formatExperience(doctor.experienceYears as number)}
              </dd>
            </div>
          </div>
        ) : null}
      </dl>

      <div className="mt-auto flex items-end justify-between gap-3 border-t border-border/70 pt-4">
        {hasRating ? (
          <p
            className="flex items-center gap-1 text-xs font-semibold text-foreground"
            aria-label={`Rated ${formatRating(
              doctor.averageRating as number
            )} out of 5 from ${totalRatings} ${
              totalRatings === 1 ? "rating" : "ratings"
            }`}
          >
            <Star
              aria-hidden="true"
              className="size-3.5 fill-amber-400 text-amber-400"
            />
            {formatRating(doctor.averageRating as number)}
            <span className="font-normal text-muted-foreground">
              ({totalRatings})
            </span>
          </p>
        ) : (
          <span className="text-xs text-muted-foreground">No ratings yet</span>
        )}

        {doctorId ? (
          <Link
            href={`/doctors/${encodeURIComponent(doctorId)}`}
            className="inline-flex items-center gap-1 rounded-md text-xs font-semibold text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            View profile
            <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </Link>
        ) : null}
      </div>
    </article>
  );
}

function RecommendedSlotCard({ slot }: { slot: AiRecommendedSlot }) {
  const instanceId = useId();
  const statusLabel = formatSlotStatus(slot.status);
  const isAvailable = slot.status?.trim().toUpperCase() === "AVAILABLE";
  const doctorId = slot.doctorId?.trim();
  const statusId = `ai-slot-${instanceId}-${slot.slotId}`;

  return (
    <article
      aria-labelledby={statusId}
      className="flex h-full flex-col rounded-2xl border border-border/80 bg-white p-4 shadow-xs"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent text-primary ring-1 ring-primary/10"
          >
            <CalendarClock className="size-4" />
          </span>
          <div className="min-w-0">
            <h4
              id={statusId}
              className="font-heading text-sm font-semibold leading-5 text-foreground"
            >
              {formatSlotDate(slot.dateKey)}
            </h4>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Clock aria-hidden="true" className="size-3.5 shrink-0" />
              {getSlotTimeRange(slot)}
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              {slot.timeZone || "Time zone unavailable"}
            </p>
          </div>
        </div>
        <Badge
          variant="outline"
          className={cn(
            "shrink-0 text-[11px] font-semibold",
            isAvailable
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-border bg-muted/40 text-muted-foreground"
          )}
        >
          {statusLabel}
        </Badge>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-border/70 pt-3 text-sm">
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Mode
          </dt>
          <dd className="mt-1 flex items-center gap-1.5 text-xs font-medium text-foreground">
            {slot.consultationMode?.trim().toUpperCase() === "IN_PERSON" ? (
              <MapPin aria-hidden="true" className="size-3.5 shrink-0 text-primary" />
            ) : (
              <Video aria-hidden="true" className="size-3.5 shrink-0 text-primary" />
            )}
            {formatConsultationMode(slot.consultationMode || "")}
          </dd>
        </div>
        <div>
          <dt className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            <ReceiptText aria-hidden="true" className="size-3" />
            Slot fee
          </dt>
          <dd className="mt-1 font-heading text-base font-bold text-foreground">
            {formatCurrency(slot.consultationFee)}
          </dd>
        </div>
      </dl>

      {doctorId ? (
        <div className="mt-auto border-t border-border/70 pt-3">
          <Link
            href={`/doctors/${encodeURIComponent(doctorId)}`}
            className="inline-flex items-center gap-1 rounded-md text-xs font-semibold text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Open doctor profile
            <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
      ) : null}
    </article>
  );
}

export function AiResponseCard({ response }: { response: AiChatData }) {
  const doctors = response.recommendedDoctors ?? [];
  const slots = response.recommendedSlots ?? [];
  const suggestedDepartment = response.suggestedDepartment;
  const hasRecommendations = Boolean(
    suggestedDepartment || doctors.length > 0 || slots.length > 0
  );

  return (
    <div className="space-y-4">
      <div className="rounded-2xl rounded-tl-md border border-border/80 bg-white px-4 py-3.5 shadow-xs">
        <p className="whitespace-pre-wrap break-words text-sm leading-6 text-foreground">
          {response.reply}
        </p>
      </div>

      {hasRecommendations ? (
        <section
          aria-label="AI recommendations"
          className="space-y-4 rounded-2xl border border-border/70 bg-muted/20 p-4"
        >
          {suggestedDepartment ? (
            <div className="flex flex-col gap-2 rounded-xl border border-primary/15 bg-accent/60 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white text-primary ring-1 ring-primary/10"
                >
                  <Stethoscope className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-primary">
                    Suggested department
                  </p>
                  <p className="truncate font-heading text-sm font-semibold text-foreground">
                    {suggestedDepartment.name}
                  </p>
                </div>
              </div>
              <code className="w-fit rounded-md bg-white/80 px-2 py-1 text-[11px] text-muted-foreground ring-1 ring-border/70">
                {suggestedDepartment.slug}
              </code>
            </div>
          ) : null}

          {doctors.length > 0 ? (
            <div>
              <h3 className="font-heading text-sm font-semibold text-foreground">
                Recommended doctors
              </h3>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Approved and active doctors returned by the PatientCare
                Backend.
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {doctors.map((doctor, index) => (
                  <RecommendedDoctorCard
                    key={doctor.doctorId || `doctor-${index}`}
                    doctor={doctor}
                  />
                ))}
              </div>
            </div>
          ) : null}

          {slots.length > 0 ? (
            <div>
              <h3 className="font-heading text-sm font-semibold text-foreground">
                Available appointment slots
              </h3>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Select a doctor profile to continue with the normal booking
                flow.
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {slots.map((slot, index) => (
                  <RecommendedSlotCard
                    key={slot.slotId || `slot-${index}`}
                    slot={slot}
                  />
                ))}
              </div>
            </div>
          ) : null}

          {suggestedDepartment && doctors.length === 0 && slots.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-white/70 px-4 py-4 text-sm leading-6 text-muted-foreground">
              No recommended doctors or available slots were returned for this
              suggestion right now. You can browse the doctor directory to
              explore other specialists.
              <div className="mt-3">
                <Link
                  href="/doctors"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "h-8 rounded-lg bg-white px-3 text-xs font-semibold"
                  )}
                >
                  Browse doctors
                </Link>
              </div>
            </div>
          ) : null}
        </section>
      ) : null}

      <aside
        role="note"
        aria-label="Medical disclaimer"
        className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-amber-950"
      >
        <ShieldAlert
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-amber-700"
        />
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-800">
            Medical disclaimer
          </p>
          <p className="mt-1 text-xs leading-5">{response.disclaimer}</p>
        </div>
      </aside>
    </div>
  );
}
