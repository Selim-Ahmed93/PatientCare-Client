import { formatCurrency } from "@/lib/format";

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  PENDING: "Pending verification",
  PAID: "Paid",
  FAILED: "Failed",
  REFUNDED: "Refunded",
};

const PAYMENT_PROVIDER_LABELS: Record<string, string> = {
  STRIPE: "Stripe",
};

export function normalizePaymentStatus(
  status: string | null | undefined
): string {
  return (status ?? "").trim().toUpperCase();
}

export function formatPaymentStatus(
  status: string | null | undefined
): string {
  const normalized = normalizePaymentStatus(status);

  if (!normalized) {
    return "Status unavailable";
  }

  const knownLabel = PAYMENT_STATUS_LABELS[normalized];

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

export function formatPaymentProvider(
  provider: string | null | undefined
): string {
  const normalized = (provider ?? "").trim().toUpperCase();

  if (!normalized) {
    return "Unavailable";
  }

  return PAYMENT_PROVIDER_LABELS[normalized] ?? provider?.trim() ?? "Unavailable";
}

/**
 * Formats the major-unit amount returned by the backend using the currency
 * stored on the payment record.
 */
export function formatPaymentAmount(
  amount: number,
  currency?: string | null
): string {
  if (!Number.isFinite(amount)) {
    return "—";
  }

  const code = (currency ?? "").trim().toUpperCase();

  if (!code) {
    return new Intl.NumberFormat("en-US", {
      maximumFractionDigits: 2,
    }).format(amount);
  }

  if (code === "BDT") {
    return formatCurrency(amount);
  }

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${code} ${amount.toFixed(2)}`;
  }
}

export function formatPaymentDate(
  value: string | null | undefined
): string {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}
