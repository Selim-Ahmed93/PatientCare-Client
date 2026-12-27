import {
  CheckCircle2,
  Circle,
  Clock,
  MapPin,
  ReceiptText,
  Video,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  formatConsultationMode,
  formatCurrency,
} from "@/lib/format";
import { formatSlotTimeRange } from "@/lib/slot-format";
import { cn } from "@/lib/utils";
import type { DoctorSlot } from "@/types/slot";

interface DoctorSlotCardProps {
  slot: DoctorSlot;
  baseFee?: number;
  selected?: boolean;
  onSelect?: (slot: DoctorSlot) => void;
}

export function DoctorSlotCard({
  slot,
  baseFee,
  selected = false,
  onSelect,
}: DoctorSlotCardProps) {
  const isInPerson =
    (slot.consultationMode ?? "").toUpperCase() === "IN_PERSON";
  const ModeIcon = isInPerson ? MapPin : Video;
  const slotFee = slot.consultationFee;
  const feeDiffers =
    typeof baseFee === "number" &&
    Number.isFinite(baseFee) &&
    Number.isFinite(slotFee) &&
    baseFee !== slotFee;
  const statusLabel =
    slot.status === "AVAILABLE"
      ? "Available"
      : slot.status || "Slot";
  const isSelectable = typeof onSelect === "function";

  const cardClassName = cn(
    "flex h-full flex-col rounded-2xl border bg-white p-4 text-left shadow-xs transition-all",
    selected
      ? "border-primary ring-2 ring-primary/25 shadow-md shadow-primary/10"
      : "border-border/80",
    isSelectable &&
      "cursor-pointer hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
  );

  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span
            aria-hidden="true"
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-xl ring-1 transition-colors",
              selected
                ? "bg-primary text-primary-foreground ring-primary/20"
                : "bg-accent text-primary ring-primary/10"
            )}
          >
            <Clock className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="font-heading text-sm font-semibold leading-5 text-foreground">
              {formatSlotTimeRange(slot)}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">
              {slot.timeZone}
            </p>
          </div>
        </div>

        <Badge
          variant="secondary"
          className="shrink-0 gap-1.5 border border-primary/15 bg-accent px-2 text-[11px] font-semibold text-accent-foreground"
        >
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-emerald-500"
          />
          {statusLabel}
        </Badge>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-border/70 pt-3 text-sm">
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Mode
          </dt>
          <dd className="mt-1 flex items-center gap-1.5 font-medium text-foreground">
            <ModeIcon
              aria-hidden="true"
              className="size-3.5 shrink-0 text-primary"
            />
            {formatConsultationMode(slot.consultationMode)}
          </dd>
        </div>
        <div>
          <dt className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            <ReceiptText aria-hidden="true" className="size-3" />
            Slot fee
          </dt>
          <dd className="mt-1 font-heading text-base font-bold text-foreground">
            {formatCurrency(slotFee)}
          </dd>
        </div>
      </dl>

      {feeDiffers ? (
        <p className="mt-3 text-[11px] leading-4 text-muted-foreground">
          This slot fee differs from the doctor&apos;s base
          consultation fee.
        </p>
      ) : null}

      {isSelectable ? (
        <p
          className={cn(
            "mt-3 flex items-center gap-1.5 border-t border-border/70 pt-3 text-xs font-semibold",
            selected ? "text-primary" : "text-muted-foreground"
          )}
        >
          {selected ? (
            <CheckCircle2 aria-hidden="true" className="size-3.5" />
          ) : (
            <Circle aria-hidden="true" className="size-3.5" />
          )}
          {selected ? "Selected for booking" : "Select this slot to book"}
        </p>
      ) : null}
    </>
  );

  if (isSelectable) {
    return (
      <button
        type="button"
        aria-pressed={selected}
        onClick={() => onSelect(slot)}
        className={cn(cardClassName, "w-full")}
      >
        {content}
      </button>
    );
  }

  return <article className={cardClassName}>{content}</article>;
}
