const BDT_FORMATTER = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "BDT",
  currencyDisplay: "narrowSymbol",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatCurrency(amount: number): string {
  if (!Number.isFinite(amount)) {
    return "—";
  }

  return BDT_FORMATTER.format(amount);
}

export function formatRating(rating: number): string {
  if (!Number.isFinite(rating)) {
    return "—";
  }

  return rating.toFixed(1);
}

export function formatExperience(years: number): string {
  if (!Number.isFinite(years) || years < 0) {
    return "Experience not listed";
  }

  if (years === 0) {
    return "Less than 1 year experience";
  }

  return `${years} ${years === 1 ? "year" : "years"} experience`;
}

export function formatLocation(location?: {
  city?: string;
  state?: string;
  country?: string;
}): string {
  if (!location) {
    return "";
  }

  return [location.city, location.state, location.country]
    .map((part) => (typeof part === "string" ? part.trim() : ""))
    .filter(Boolean)
    .join(", ");
}

export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);

  if (words.length === 0) {
    return "?";
  }

  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }

  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

const CONSULTATION_MODE_LABELS: Record<string, string> = {
  ONLINE: "Online consultation",
  IN_PERSON: "In-person visit",
};

export function formatConsultationMode(mode: string): string {
  const normalized = mode.trim().toUpperCase();
  const knownLabel = CONSULTATION_MODE_LABELS[normalized];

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
