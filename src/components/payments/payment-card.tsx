"use client";

import Link from "next/link";
import {
  CalendarClock,
  ReceiptText,
  Stethoscope,
} from "lucide-react";

import { PaymentStatusBadge } from "@/components/payments/payment-status-badge";
import { useDoctorDetail } from "@/hooks/use-doctor-detail";
import {
  formatPaymentAmount,
  formatPaymentDate,
  formatPaymentProvider,
  normalizePaymentStatus,
} from "@/lib/payment-format";
import { cn } from "@/lib/utils";
import type { Payment } from "@/types/payment";

const STATUS_NOTES: Record<string, string> = {
  PENDING: "Awaiting Stripe webhook verification by the Backend.",
  PAID: "Payment verified by the Backend.",
  FAILED: "The Backend reports this payment attempt as failed.",
  REFUNDED: "The Backend reports this payment was refunded.",
};

interface PaymentCardProps {
  payment: Payment;
  className?: string;
}

export function PaymentCard({ payment, className }: PaymentCardProps) {
  const doctorQuery = useDoctorDetail(payment.doctorId?.trim() ?? "");
  const doctor = doctorQuery.data;
  const doctorName = doctor?.name?.trim();
  const doctorSummary = [
    doctor?.professionalTitle,
    doctor?.specialization,
    doctor?.department?.name,
  ]
    .filter(Boolean)
    .join(" · ");
  const normalizedStatus = normalizePaymentStatus(payment.status);
  const statusNote = STATUS_NOTES[normalizedStatus];
  const currency = payment.currency?.trim().toUpperCase();

  return (
    <article
      className={cn(
        "flex h-full flex-col rounded-2xl border border-border/80 bg-white p-5 shadow-xs transition-shadow hover:shadow-md",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary ring-1 ring-primary/10"
          >
            <ReceiptText className="size-5" />
          </span>
          <div className="min-w-0">
            {doctorName ? (
              <h3 className="truncate font-heading text-base font-semibold leading-6 text-foreground">
                <Link
                  href={`/doctors/${encodeURIComponent(payment.doctorId)}`}
                  prefetch={false}
                  className="underline-offset-4 hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  {doctorName}
                </Link>
              </h3>
            ) : doctorQuery.isPending ? (
              <span
                aria-hidden="true"
                className="block h-5 w-40 animate-pulse rounded bg-muted"
              />
            ) : (
              <h3 className="font-heading text-base font-semibold leading-6 text-foreground">
                Doctor
              </h3>
            )}
            {!doctorQuery.isPending && doctorSummary ? (
              <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                {doctorSummary}
              </p>
            ) : null}
          </div>
        </div>

        <PaymentStatusBadge status={payment.status} />
      </div>

      <dl className="mt-5 grid gap-4 border-t border-border/70 pt-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            <ReceiptText aria-hidden="true" className="size-3.5" />
            Amount
          </dt>
          <dd className="mt-1 font-heading text-base font-bold text-foreground">
            {formatPaymentAmount(payment.amount, payment.currency)}
          </dd>
        </div>

        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Currency
          </dt>
          <dd className="mt-1 font-semibold text-foreground">
            {currency || "—"}
          </dd>
        </div>

        <div className="sm:col-span-2">
          <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Payment reference
          </dt>
          <dd className="mt-1 break-all font-mono text-xs text-muted-foreground">
            {payment._id}
          </dd>
        </div>

        <div className="sm:col-span-2">
          <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            <CalendarClock aria-hidden="true" className="size-3.5" />
            Appointment reference
          </dt>
          <dd className="mt-1">
            <Link
              href={`/appointments/${encodeURIComponent(
                payment.appointmentId
              )}`}
              prefetch={false}
              className="break-all font-mono text-xs font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {payment.appointmentId}
            </Link>
          </dd>
        </div>

        <div>
          <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            <Stethoscope aria-hidden="true" className="size-3.5" />
            Provider
          </dt>
          <dd className="mt-1 font-medium text-foreground">
            {formatPaymentProvider(payment.provider)}
          </dd>
        </div>

        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Initiated
          </dt>
          <dd className="mt-1 font-medium text-foreground">
            {formatPaymentDate(payment.createdAt)}
          </dd>
        </div>

        {payment.paidAt ? (
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Paid
            </dt>
            <dd className="mt-1 font-medium text-foreground">
              {formatPaymentDate(payment.paidAt)}
            </dd>
          </div>
        ) : null}

        {payment.refundedAt ? (
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Refunded
            </dt>
            <dd className="mt-1 font-medium text-foreground">
              {formatPaymentDate(payment.refundedAt)}
            </dd>
          </div>
        ) : null}
      </dl>

      {statusNote ? (
        <p className="mt-5 border-t border-border/70 pt-4 text-xs leading-5 text-muted-foreground">
          {statusNote}
        </p>
      ) : null}
    </article>
  );
}
