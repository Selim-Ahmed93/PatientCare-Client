import {
  getDateKeyInTimeZone,
  getTimeValueInTimeZone,
  isValidDateKey,
  isValidTimeValue,
  isValidTimeZone,
  zonedDateTimeToUtcIso,
} from "@/lib/time-zone";
import type {
  OperatorSlot,
  SlotConsultationMode,
  SlotMutationInput,
} from "@/types/slot";

const SLOT_STATUS_LABELS: Record<string, string> = {
  AVAILABLE: "Available",
  HELD: "Held",
  BOOKED: "Booked",
  CANCELLED: "Cancelled",
};

export function normalizeSlotStatus(
  status: string | null | undefined
): string {
  return (status ?? "").trim().toUpperCase();
}

export function formatSlotStatus(
  status: string | null | undefined
): string {
  const normalized = normalizeSlotStatus(status);

  if (!normalized) {
    return "Status unavailable";
  }

  const knownLabel = SLOT_STATUS_LABELS[normalized];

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

export function isSlotAvailable(
  slot: Pick<OperatorSlot, "status">
): boolean {
  return normalizeSlotStatus(slot.status) === "AVAILABLE";
}

export function isSlotFuture(
  slot: Pick<OperatorSlot, "startAt">,
  nowMs: number = Date.now()
): boolean {
  const startMs = Date.parse(slot.startAt);
  return Number.isFinite(startMs) && startMs > nowMs;
}

export function canEditOperatorSlot(
  slot: Pick<OperatorSlot, "status" | "startAt">,
  nowMs: number = Date.now()
): boolean {
  return isSlotAvailable(slot) && isSlotFuture(slot, nowMs);
}

export function canCancelOperatorSlot(
  slot: Pick<OperatorSlot, "status">
): boolean {
  return isSlotAvailable(slot);
}

export interface SlotFormValues {
  date: string;
  startTime: string;
  endTime: string;
  timeZone: string;
  consultationMode: SlotConsultationMode;
  consultationFee: string;
}

export type SlotFormField = keyof SlotFormValues;

export type SlotFormErrors = Partial<Record<SlotFormField, string>>;

export function createEmptySlotFormValues(): SlotFormValues {
  return {
    date: "",
    startTime: "",
    endTime: "",
    timeZone: "",
    consultationMode: "ONLINE",
    consultationFee: "",
  };
}

export function slotToFormValues(slot: OperatorSlot): SlotFormValues {
  const mode =
    (slot.consultationMode ?? "").trim().toUpperCase() === "IN_PERSON"
      ? "IN_PERSON"
      : "ONLINE";
  const fee = Number(slot.consultationFee);

  return {
    date:
      getDateKeyInTimeZone(slot.startAt, slot.timeZone) ||
      slot.dateKey ||
      "",
    startTime: getTimeValueInTimeZone(slot.startAt, slot.timeZone),
    endTime: getTimeValueInTimeZone(slot.endAt, slot.timeZone),
    timeZone: slot.timeZone ?? "",
    consultationMode: mode,
    consultationFee: Number.isFinite(fee) ? String(fee) : "",
  };
}

export interface ValidateSlotFormOptions {
  nowMs?: number;
  requireFuture?: boolean;
}

export interface ValidateSlotFormResult {
  errors: SlotFormErrors;
  input: SlotMutationInput | null;
}

export function validateSlotForm(
  values: SlotFormValues,
  options: ValidateSlotFormOptions = {}
): ValidateSlotFormResult {
  const errors: SlotFormErrors = {};
  const nowMs = options.nowMs ?? Date.now();
  const requireFuture = options.requireFuture ?? true;
  const date = values.date.trim();
  const startTime = values.startTime.trim();
  const endTime = values.endTime.trim();
  const timeZone = values.timeZone.trim();
  const feeText = values.consultationFee.trim();
  const mode = values.consultationMode;

  if (!date) {
    errors.date = "Select a date.";
  } else if (!isValidDateKey(date)) {
    errors.date = "Use a valid date in YYYY-MM-DD format.";
  }

  if (!timeZone) {
    errors.timeZone = "Enter the IANA time zone for this slot.";
  } else if (!isValidTimeZone(timeZone)) {
    errors.timeZone =
      "Enter a valid IANA time zone, such as Asia/Dhaka.";
  }

  if (!startTime) {
    errors.startTime = "Select a start time.";
  } else if (!isValidTimeValue(startTime)) {
    errors.startTime = "Use a valid start time.";
  }

  if (!endTime) {
    errors.endTime = "Select an end time.";
  } else if (!isValidTimeValue(endTime)) {
    errors.endTime = "Use a valid end time.";
  }

  if (
    !errors.startTime &&
    !errors.endTime &&
    endTime <= startTime
  ) {
    errors.endTime =
      "End time must be after start time on the same date.";
  }

  if (mode !== "ONLINE" && mode !== "IN_PERSON") {
    errors.consultationMode = "Select a consultation mode.";
  }

  let consultationFee: number | null = null;

  if (!feeText) {
    errors.consultationFee = "Enter a consultation fee.";
  } else {
    const parsedFee = Number(feeText);

    if (!Number.isFinite(parsedFee) || parsedFee <= 0) {
      errors.consultationFee =
        "Consultation fee must be a positive number.";
    } else {
      consultationFee = parsedFee;
    }
  }

  if (
    errors.date ||
    errors.timeZone ||
    errors.startTime ||
    errors.endTime
  ) {
    return { errors, input: null };
  }

  const startAt = zonedDateTimeToUtcIso(date, startTime, timeZone);
  const endAt = zonedDateTimeToUtcIso(date, endTime, timeZone);

  if (!startAt) {
    errors.startTime =
      "This start time does not exist in the selected time zone. Choose another time.";
  }

  if (!endAt) {
    errors.endTime =
      "This end time does not exist in the selected time zone. Choose another time.";
  }

  if (errors.startTime || errors.endTime || !startAt || !endAt) {
    return { errors, input: null };
  }

  const startMs = Date.parse(startAt);
  const endMs = Date.parse(endAt);

  if (!(endMs > startMs)) {
    errors.endTime =
      "End time must be after start time on the same local date.";
    return { errors, input: null };
  }

  if (requireFuture && startMs <= nowMs) {
    errors.startTime = "Start time must be in the future.";
    return { errors, input: null };
  }

  if (
    Object.keys(errors).length > 0 ||
    consultationFee === null ||
    (mode !== "ONLINE" && mode !== "IN_PERSON")
  ) {
    return { errors, input: null };
  }

  return {
    errors,
    input: {
      startAt,
      endAt,
      timeZone,
      consultationFee,
      consultationMode: mode,
    },
  };
}
