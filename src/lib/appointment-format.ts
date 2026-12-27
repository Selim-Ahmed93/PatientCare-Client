import { formatSlotTime } from "@/lib/slot-format";
import type { Appointment } from "@/types/appointment";

const STATUS_LABELS: Record<string, string> = {
  PENDING_PAYMENT: "Pending payment",
  CONFIRMED: "Confirmed",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  EXPIRED: "Expired",
};

const APPOINTMENT_DATE_FORMATTER_OPTIONS: Intl.DateTimeFormatOptions = {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
};

const HOLD_DATE_TIME_OPTIONS: Intl.DateTimeFormatOptions = {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZoneName: "short",
};

export function normalizeAppointmentStatus(
  status: string | null | undefined
): string {
  return (status ?? "").trim().toUpperCase();
}

export function formatAppointmentStatus(
  status: string | null | undefined
): string {
  const normalized = normalizeAppointmentStatus(status);

  if (!normalized) {
    return "Status unavailable";
  }

  const knownLabel = STATUS_LABELS[normalized];

  if (knownLabel) {
    return knownLabel;
  }

  return normalized
    .toLowerCase()
    .split(/[_\s-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function formatAppointmentDate(
  isoDate: string,
  timeZone: string
): string {
  const date = new Date(isoDate);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  try {
    return new Intl.DateTimeFormat("en-US", {
      ...APPOINTMENT_DATE_FORMATTER_OPTIONS,
      timeZone,
    }).format(date);
  } catch {
    return "Date unavailable";
  }
}

export function formatAppointmentTimeRange(
  startAt: string,
  endAt: string,
  timeZone: string
): string {
  const start = formatSlotTime(startAt, timeZone);
  const end = formatSlotTime(endAt, timeZone);

  if (start === "—" && end === "—") {
    return "Time unavailable";
  }

  return `${start} – ${end}`;
}

export function formatAppointmentDateTimeInTimeZone(
  isoDate: string | null | undefined,
  timeZone: string
): string {
  if (!isoDate) {
    return "—";
  }

  const date = new Date(isoDate);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  try {
    return new Intl.DateTimeFormat("en-US", {
      ...HOLD_DATE_TIME_OPTIONS,
      timeZone,
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat("en-US", HOLD_DATE_TIME_OPTIONS).format(
      date
    );
  }
}

export function getHoldExpiryMs(
  holdExpiresAt: string | null | undefined
): number | null {
  if (!holdExpiresAt) {
    return null;
  }

  const parsed = Date.parse(holdExpiresAt);

  return Number.isFinite(parsed) ? parsed : null;
}

export function formatCountdown(msRemaining: number): string {
  if (!Number.isFinite(msRemaining) || msRemaining <= 0) {
    return "0s";
  }

  const totalSeconds = Math.ceil(msRemaining / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }

  if (minutes > 0) {
    return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
  }

  return `${seconds}s`;
}

export function isAppointmentCancellable(
  appointment: Pick<Appointment, "status" | "holdExpiresAt">,
  nowMs: number = Date.now()
): boolean {
  if (normalizeAppointmentStatus(appointment.status) !== "PENDING_PAYMENT") {
    return false;
  }

  const expiryMs = getHoldExpiryMs(appointment.holdExpiresAt);

  return expiryMs !== null && expiryMs > nowMs;
}
