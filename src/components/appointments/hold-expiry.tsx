"use client";

import { useNow } from "@/hooks/use-now";
import {
  formatAppointmentDateTimeInTimeZone,
  formatCountdown,
  getHoldExpiryMs,
  normalizeAppointmentStatus,
} from "@/lib/appointment-format";
import { cn } from "@/lib/utils";

interface HoldExpiryDisplayProps {
  holdExpiresAt?: string | null;
  timeZone: string;
  status?: string | null;
  className?: string;
}

export function HoldExpiryDisplay({
  holdExpiresAt,
  timeZone,
  status,
  className,
}: HoldExpiryDisplayProps) {
  const isPending =
    normalizeAppointmentStatus(status) === "PENDING_PAYMENT";
  const now = useNow(isPending ? 1000 : 60_000);

  if (!holdExpiresAt) {
    return <span className={className}>—</span>;
  }

  const expiryMs = getHoldExpiryMs(holdExpiresAt);
  const isExpired = expiryMs === null || expiryMs <= now;
  const absolute = formatAppointmentDateTimeInTimeZone(
    holdExpiresAt,
    timeZone
  );

  return (
    <span className={cn("inline-flex flex-col gap-0.5", className)}>
      <span className="font-medium text-foreground">{absolute}</span>
      {isPending ? (
        <span
          className={cn(
            "text-xs font-semibold",
            isExpired ? "text-destructive" : "text-amber-700"
          )}
        >
          {isExpired
            ? "Hold expired — awaiting backend status update"
            : `Expires in ${formatCountdown(expiryMs - now)}`}
        </span>
      ) : null}
    </span>
  );
}
