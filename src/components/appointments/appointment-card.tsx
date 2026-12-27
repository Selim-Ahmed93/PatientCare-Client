"use client";

import Link from "next/link";
import {
  CalendarClock,
  Clock,
  MapPin,
  ReceiptText,
  Stethoscope,
  Video,
} from "lucide-react";

import { AppointmentStatusBadge } from "@/components/appointments/appointment-status-badge";
import { HoldExpiryDisplay } from "@/components/appointments/hold-expiry";
import { buttonVariants } from "@/components/ui/button";
import { useDoctorDetail } from "@/hooks/use-doctor-detail";
import {
  formatAppointmentDate,
  formatAppointmentTimeRange,
} from "@/lib/appointment-format";
import {
  formatConsultationMode,
  formatCurrency,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Appointment } from "@/types/appointment";

interface AppointmentCardProps {
  appointment: Appointment;
}

export function AppointmentCard({
  appointment,
}: AppointmentCardProps) {
  const fallbackDoctor = appointment.doctor;
  const embeddedDoctorName = fallbackDoctor?.name?.trim();
  const needsDoctorDetail =
    !embeddedDoctorName && Boolean(appointment.doctorId);
  const doctorQuery = useDoctorDetail(
    needsDoctorDetail ? appointment.doctorId : ""
  );
  const doctor = doctorQuery.data;
  const doctorName =
    embeddedDoctorName || doctor?.name?.trim();
  const isDoctorLoading =
    needsDoctorDetail && doctorQuery.isPending;
  const doctorTitle =
    doctor?.professionalTitle ?? fallbackDoctor?.professionalTitle;
  const doctorSpecialization =
    doctor?.specialization ?? fallbackDoctor?.specialization;
  const doctorSummary = [doctorTitle, doctorSpecialization]
    .filter(Boolean)
    .join(" · ");
  const isInPerson =
    (appointment.consultationMode ?? "").toUpperCase() ===
    "IN_PERSON";
  const ModeIcon = isInPerson ? MapPin : Video;

  return (
    <article className="flex h-full flex-col rounded-2xl border border-border/80 bg-white p-5 shadow-xs transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary ring-1 ring-primary/10"
          >
            <Stethoscope className="size-5" />
          </span>
          <div className="min-w-0">
            {doctorName ? (
              <h3 className="font-heading text-base font-semibold leading-6 text-foreground">
                {doctorName}
              </h3>
            ) : isDoctorLoading ? (
              <span
                aria-hidden="true"
                className="block h-5 w-40 animate-pulse rounded bg-muted"
              />
            ) : (
              <h3 className="font-heading text-base font-semibold leading-6 text-foreground">
                Doctor
              </h3>
            )}
            {!isDoctorLoading && doctorSummary ? (
              <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                {doctorSummary}
              </p>
            ) : null}
          </div>
        </div>

        <AppointmentStatusBadge status={appointment.status} />
      </div>

      <dl className="mt-5 grid gap-4 border-t border-border/70 pt-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            <CalendarClock aria-hidden="true" className="size-3.5" />
            Date
          </dt>
          <dd className="mt-1 font-semibold text-foreground">
            {formatAppointmentDate(
              appointment.startAt,
              appointment.timeZone
            )}
          </dd>
        </div>

        <div>
          <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            <Clock aria-hidden="true" className="size-3.5" />
            Time
          </dt>
          <dd className="mt-1 font-semibold text-foreground">
            {formatAppointmentTimeRange(
              appointment.startAt,
              appointment.endAt,
              appointment.timeZone
            )}
          </dd>
          <dd className="mt-0.5 text-xs text-muted-foreground">
            {appointment.timeZone}
          </dd>
        </div>

        <div>
          <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            <ModeIcon aria-hidden="true" className="size-3.5" />
            Mode
          </dt>
          <dd className="mt-1 font-medium text-foreground">
            {formatConsultationMode(appointment.consultationMode)}
          </dd>
        </div>

        <div>
          <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            <ReceiptText aria-hidden="true" className="size-3.5" />
            Fee
          </dt>
          <dd className="mt-1 font-heading text-base font-bold text-foreground">
            {formatCurrency(appointment.consultationFee)}
          </dd>
        </div>
      </dl>

      {appointment.holdExpiresAt ? (
        <div className="mt-4 rounded-xl border border-border/70 bg-background/70 px-3.5 py-3 text-xs">
          <p className="font-semibold uppercase tracking-wide text-muted-foreground">
            Hold expiry
          </p>
          <div className="mt-1">
            <HoldExpiryDisplay
              holdExpiresAt={appointment.holdExpiresAt}
              timeZone={appointment.timeZone}
              status={appointment.status}
            />
          </div>
        </div>
      ) : null}

      {appointment.cancellationReason ? (
        <p className="mt-3 rounded-xl border border-border/70 bg-background/70 px-3.5 py-2.5 text-xs leading-5 text-muted-foreground">
          <span className="font-semibold text-foreground">
            Cancellation reason:
          </span>{" "}
          {appointment.cancellationReason}
        </p>
      ) : null}

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-border/70 pt-4">
        <p className="text-xs text-muted-foreground">
          Appointment ID:{" "}
          <span className="font-mono text-[11px] text-foreground">
            {appointment._id}
          </span>
        </p>
        <Link
          href={`/appointments/${encodeURIComponent(
            appointment._id
          )}`}
          prefetch={false}
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "h-9 shrink-0 rounded-lg bg-white px-3.5 text-sm font-semibold"
          )}
        >
          View details
        </Link>
      </div>
    </article>
  );
}
