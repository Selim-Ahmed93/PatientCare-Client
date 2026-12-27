const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_VALUE_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

const FALLBACK_TIME_ZONES = [
  "UTC",
  "Asia/Dhaka",
  "Asia/Kolkata",
  "Asia/Karachi",
  "Asia/Dubai",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Europe/London",
  "Europe/Berlin",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Australia/Sydney",
];

interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

function getZonedParts(date: Date, timeZone: string): ZonedParts {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const values: Record<string, string> = {};

  for (const part of parts) {
    if (part.type !== "literal") {
      values[part.type] = part.value;
    }
  }

  return {
    year: Number(values.year),
    month: Number(values.month),
    day: Number(values.day),
    hour: Number(values.hour) % 24,
    minute: Number(values.minute),
    second: Number(values.second),
  };
}

export function isValidTimeZone(timeZone: string): boolean {
  if (typeof timeZone !== "string" || !timeZone.trim()) {
    return false;
  }

  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    return true;
  } catch {
    return false;
  }
}

export function isValidDateKey(value: string): boolean {
  const match = DATE_KEY_PATTERN.exec(value);

  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function isValidTimeValue(value: string): boolean {
  return TIME_VALUE_PATTERN.test(value);
}

export function getDateKeyInTimeZone(
  isoDate: string,
  timeZone: string
): string {
  const date = new Date(isoDate);

  if (Number.isNaN(date.getTime()) || !isValidTimeZone(timeZone)) {
    return "";
  }

  try {
    const parts = getZonedParts(date, timeZone);

    return `${String(parts.year).padStart(4, "0")}-${String(
      parts.month
    ).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;
  } catch {
    return "";
  }
}

export function getTimeValueInTimeZone(
  isoDate: string,
  timeZone: string
): string {
  const date = new Date(isoDate);

  if (Number.isNaN(date.getTime()) || !isValidTimeZone(timeZone)) {
    return "";
  }

  try {
    const parts = getZonedParts(date, timeZone);

    return `${String(parts.hour).padStart(2, "0")}:${String(
      parts.minute
    ).padStart(2, "0")}`;
  } catch {
    return "";
  }
}

function getTimeZoneOffsetMs(instantMs: number, timeZone: string): number {
  const parts = getZonedParts(new Date(instantMs), timeZone);
  const asUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second
  );

  return asUtc - instantMs;
}

/**
 * Converts a wall-clock date/time in an IANA time zone to an ISO UTC string.
 * Returns null when the input is invalid or the local time does not exist
 * (for example, during a daylight-saving transition).
 */
export function zonedDateTimeToUtcIso(
  dateKey: string,
  timeValue: string,
  timeZone: string
): string | null {
  if (
    !isValidDateKey(dateKey) ||
    !isValidTimeValue(timeValue) ||
    !isValidTimeZone(timeZone)
  ) {
    return null;
  }

  const dateMatch = DATE_KEY_PATTERN.exec(dateKey);
  const timeMatch = TIME_VALUE_PATTERN.exec(timeValue);

  if (!dateMatch || !timeMatch) {
    return null;
  }

  const year = Number(dateMatch[1]);
  const month = Number(dateMatch[2]);
  const day = Number(dateMatch[3]);
  const hour = Number(timeMatch[1]);
  const minute = Number(timeMatch[2]);
  const targetUtcMs = Date.UTC(year, month - 1, day, hour, minute, 0, 0);

  try {
    const firstOffset = getTimeZoneOffsetMs(targetUtcMs, timeZone);
    let candidateMs = targetUtcMs - firstOffset;
    const secondOffset = getTimeZoneOffsetMs(candidateMs, timeZone);

    if (secondOffset !== firstOffset) {
      candidateMs = targetUtcMs - secondOffset;
    }

    const candidateIso = new Date(candidateMs).toISOString();

    if (
      getDateKeyInTimeZone(candidateIso, timeZone) !== dateKey ||
      getTimeValueInTimeZone(candidateIso, timeZone) !== timeValue
    ) {
      return null;
    }

    return candidateIso;
  } catch {
    return null;
  }
}

export function getBrowserTimeZone(): string {
  try {
    const resolved = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return resolved && isValidTimeZone(resolved) ? resolved : "UTC";
  } catch {
    return "UTC";
  }
}

export function getSupportedTimeZones(): string[] {
  try {
    const intl = Intl as typeof Intl & {
      supportedValuesOf?: (key: string) => string[];
    };

    if (typeof intl.supportedValuesOf === "function") {
      const supported = intl.supportedValuesOf("timeZone");

      if (Array.isArray(supported) && supported.length > 0) {
        return ["UTC", ...supported.filter((zone) => zone !== "UTC")];
      }
    }
  } catch {
    // Fall back to the common zone list below.
  }

  return FALLBACK_TIME_ZONES;
}
