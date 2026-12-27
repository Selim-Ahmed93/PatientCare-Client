import type { DoctorSlot } from "@/types/slot";

const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

const SLOT_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const SLOT_TIME_OPTIONS: Intl.DateTimeFormatOptions = {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
};

export interface SlotDateGroup<T extends DoctorSlot = DoctorSlot> {
  dateKey: string;
  slots: T[];
}

export function parseSlotDateKey(dateKey: string): Date | null {
  const match = DATE_KEY_PATTERN.exec(dateKey);

  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day, 12));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
}

export function formatSlotDate(dateKey: string): string {
  const date = parseSlotDateKey(dateKey);

  if (!date) {
    return dateKey || "Date unavailable";
  }

  return SLOT_DATE_FORMATTER.format(date);
}

export function formatSlotTime(
  isoDate: string,
  timeZone: string
): string {
  const date = new Date(isoDate);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  try {
    return new Intl.DateTimeFormat("en-US", {
      ...SLOT_TIME_OPTIONS,
      timeZone,
    }).format(date);
  } catch {
    return "—";
  }
}

export function formatSlotTimeRange(slot: DoctorSlot): string {
  const start = formatSlotTime(slot.startAt, slot.timeZone);
  const end = formatSlotTime(slot.endAt, slot.timeZone);

  if (start === "—" && end === "—") {
    return "Time unavailable";
  }

  return `${start} – ${end}`;
}

export function groupSlotsByDate<T extends DoctorSlot>(
  slots: T[]
): SlotDateGroup<T>[] {
  const groups = new Map<string, T[]>();

  for (const slot of slots) {
    const key = slot.dateKey || "unknown";
    const existing = groups.get(key);

    if (existing) {
      existing.push(slot);
    } else {
      groups.set(key, [slot]);
    }
  }

  return Array.from(groups, ([dateKey, groupedSlots]) => ({
    dateKey,
    slots: groupedSlots,
  }));
}
