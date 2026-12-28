"use client";

import Link from "next/link";
import {
  AlertCircle,
  CalendarCheck2,
  CalendarDays,
  Clock,
  Info,
  LoaderCircle,
  MapPin,
  ReceiptText,
  UserRound,
  Video,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatConsultationMode, formatCurrency } from "@/lib/format";
import { formatSlotDate, formatSlotTimeRange } from "@/lib/slot-format";
import { cn } from "@/lib/utils";
import type { DoctorDetail } from "@/types/doctor";
import type { DoctorSlot } from "@/types/slot";

interface BookingReviewPanelProps {
  slot: DoctorSlot;
  doctor?: DoctorDetail;
  patientName: string;
  patientEmail: string;
  isSubmitting: boolean;
  submittingLabel?: string;
  errorMessage: string | null;
  showSignInLink?: boolean;
  loginHref: string;
  onConfirm: () => void;
  onClearSelection: () => void;
}

export function BookingReviewPanel({
  slot,
  doctor,
  patientName,
  patientEmail,
  isSubmitting,
  submittingLabel = "Reserving slot...",
  errorMessage,
  showSignInLink = false,
  loginHref,
  onConfirm,
  onClearSelection,
}: BookingReviewPanelProps) {
  const isInPerson =
    (slot.consultationMode ?? "").toUpperCase() === "IN_PERSON";
  const ModeIcon = isInPerson ? MapPin : Video;
  const doctorName = doctor?.name?.trim() || "Selected doctor";

  return (
    <section
      aria-label="Review your appointment booking"
      className="rounded-2xl border border-primary/25 bg-white p-5 shadow-sm shadow-primary/5 sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary ring-1 ring-primary/10"
          >
            <CalendarCheck2 className="size-5" />
          </span>
          <div>
            <h3 className="font-heading text-lg font-bold tracking-tight text-foreground">
              Review your booking
            </h3>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Check the selected slot and patient account before
              reserving.
            </p>
          </div>
        </div>

        <Badge
          variant="secondary"
          className="w-fit shrink-0 border border-primary/15 bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground"
        >
          Selected slot
        </Badge>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-destructive/25 bg-destructive/5 px-3.5 py-3 text-sm text-destructive"
        >
          <AlertCircle
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0"
          />
          <div className="min-w-0">
            <p className="leading-5">{errorMessage}</p>
            {showSignInLink ? (
              <Link
                href={loginHref}
                prefetch={false}
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "mt-2.5 h-8 rounded-lg bg-white px-3 text-xs font-semibold"
                )}
              >
                Sign in again
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}

      <dl className="mt-5 grid gap-4 rounded-2xl border border-border/70 bg-background/70 p-4 sm:grid-cols-2">
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Doctor
          </dt>
          <dd className="mt-1 text-sm font-semibold text-foreground">
            {doctorName}
          </dd>
          {doctor?.professionalTitle || doctor?.specialization ? (
            <dd className="mt-0.5 text-xs text-muted-foreground">
              {[doctor.professionalTitle, doctor.specialization]
                .filter(Boolean)
                .join(" · ")}
            </dd>
          ) : null}
        </div>

        <div>
          <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            <UserRound aria-hidden="true" className="size-3.5" />
            Patient account
          </dt>
          <dd className="mt-1 truncate text-sm font-semibold text-foreground">
            {patientName}
          </dd>
          <dd className="mt-0.5 truncate text-xs text-muted-foreground">
            {patientEmail}
          </dd>
        </div>

        <div>
          <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            <CalendarDays aria-hidden="true" className="size-3.5" />
            Appointment date
          </dt>
          <dd className="mt-1 text-sm font-semibold text-foreground">
            {formatSlotDate(slot.dateKey)}
          </dd>
        </div>

        <div>
          <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            <Clock aria-hidden="true" className="size-3.5" />
            Time
          </dt>
          <dd className="mt-1 text-sm font-semibold text-foreground">
            {formatSlotTimeRange(slot)}
          </dd>
          <dd className="mt-0.5 text-xs text-muted-foreground">
            {slot.timeZone}
          </dd>
        </div>

        <div>
          <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            <ModeIcon aria-hidden="true" className="size-3.5" />
            Consultation mode
          </dt>
          <dd className="mt-1 text-sm font-semibold text-foreground">
            {formatConsultationMode(slot.consultationMode)}
          </dd>
        </div>

        <div>
          <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            <ReceiptText aria-hidden="true" className="size-3.5" />
            Consultation fee
          </dt>
          <dd className="mt-1 font-heading text-base font-bold text-foreground">
            {formatCurrency(slot.consultationFee)}
          </dd>
        </div>
      </dl>

      <p className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-3 text-xs leading-5 text-amber-900">
        <Info
          aria-hidden="true"
          className="mt-0.5 size-3.5 shrink-0"
        />
        Confirming reserves this slot and creates an appointment with
        status <strong className="font-semibold">Pending payment</strong>,
        then opens secure Stripe Checkout so you can pay. Your appointment
        is confirmed only after the Backend verifies Stripe&apos;s payment
        webhook. If checkout doesn&apos;t open, you can start payment from
        the appointment page before the hold expires.
      </p>

      <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
        <Button
          type="button"
          size="lg"
          onClick={onConfirm}
          disabled={isSubmitting}
          className="h-11 flex-1 rounded-xl text-sm font-semibold shadow-sm shadow-primary/20 hover:bg-primary/90"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle
                aria-hidden="true"
                className="size-4 animate-spin"
              />
              {submittingLabel}
            </>
          ) : (
            <>
              <CalendarCheck2
                aria-hidden="true"
                className="size-4"
              />
              Confirm booking
            </>
          )}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={onClearSelection}
          disabled={isSubmitting}
          className="h-11 rounded-xl px-4 text-sm font-semibold sm:w-auto"
        >
          <X aria-hidden="true" className="size-4" />
          Choose another slot
        </Button>
      </div>
    </section>
  );
}
