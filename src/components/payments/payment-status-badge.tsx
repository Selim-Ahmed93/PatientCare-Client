import { Badge } from "@/components/ui/badge";
import {
  formatPaymentStatus,
  normalizePaymentStatus,
} from "@/lib/payment-format";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, { badge: string; dot: string }> = {
  PENDING: {
    badge: "border-amber-200 bg-amber-50 text-amber-800",
    dot: "bg-amber-500",
  },
  PAID: {
    badge: "border-emerald-200 bg-emerald-50 text-emerald-800",
    dot: "bg-emerald-500",
  },
  FAILED: {
    badge: "border-destructive/20 bg-destructive/10 text-destructive",
    dot: "bg-destructive",
  },
  REFUNDED: {
    badge: "border-sky-200 bg-sky-50 text-sky-800",
    dot: "bg-sky-500",
  },
};

const FALLBACK_STYLE = {
  badge: "border-primary/15 bg-accent text-accent-foreground",
  dot: "bg-primary",
};

interface PaymentStatusBadgeProps {
  status: string | null | undefined;
  className?: string;
}

export function PaymentStatusBadge({
  status,
  className,
}: PaymentStatusBadgeProps) {
  const normalized = normalizePaymentStatus(status);
  const style = STATUS_STYLES[normalized] ?? FALLBACK_STYLE;

  return (
    <Badge
      variant="secondary"
      className={cn(
        "shrink-0 gap-1.5 border px-2 py-0.5 text-[11px] font-semibold",
        style.badge,
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn("size-1.5 rounded-full", style.dot)}
      />
      {formatPaymentStatus(status)}
    </Badge>
  );
}
