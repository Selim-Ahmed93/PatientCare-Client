/**
 * Remembers which appointment/payment attempt this browser tab started
 * checkout for so the success and cancel pages can look up that specific
 * record from the Backend. This is only used to locate records: payment
 * and appointment statuses always come from Backend API responses.
 */
export interface CheckoutContext {
  appointmentId: string;
  paymentId: string;
  savedAt: number;
}

const STORAGE_KEY = "patientcare.checkout-context.v1";
const MAX_CONTEXT_AGE_MS = 2 * 60 * 60 * 1000;

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedValue: CheckoutContext | null = null;

function parseCheckoutContext(raw: string | null): CheckoutContext | null {
  if (!raw) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(raw);

    if (!parsed || typeof parsed !== "object") {
      return null;
    }

    const value = parsed as Record<string, unknown>;
    const appointmentId =
      typeof value.appointmentId === "string"
        ? value.appointmentId.trim()
        : "";
    const paymentId =
      typeof value.paymentId === "string" ? value.paymentId.trim() : "";
    const savedAt =
      typeof value.savedAt === "number" ? value.savedAt : Number.NaN;

    if (
      !appointmentId ||
      !paymentId ||
      !Number.isFinite(savedAt) ||
      Date.now() - savedAt > MAX_CONTEXT_AGE_MS
    ) {
      return null;
    }

    return { appointmentId, paymentId, savedAt };
  } catch {
    return null;
  }
}

function readRawContext(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return window.sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function notifyListeners(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function saveCheckoutContext(input: {
  appointmentId: string;
  paymentId: string;
}): void {
  if (typeof window === "undefined") {
    return;
  }

  const value: CheckoutContext = {
    appointmentId: input.appointmentId.trim(),
    paymentId: input.paymentId.trim(),
    savedAt: Date.now(),
  };

  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Storage can be unavailable (private mode/quota); pages still fall
    // back to Backend payment history.
  }

  cachedRaw = undefined;
  notifyListeners();
}

export function clearCheckoutContext(): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }

  cachedRaw = undefined;
  notifyListeners();
}

export function getCheckoutContextSnapshot(): CheckoutContext | null {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = readRawContext();

  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedValue = parseCheckoutContext(raw);
  }

  return cachedValue;
}

export function getCheckoutContextServerSnapshot(): null {
  return null;
}

export function subscribeToCheckoutContext(listener: () => void): () => void {
  listeners.add(listener);

  if (typeof window !== "undefined") {
    window.addEventListener("storage", listener);
  }

  return () => {
    listeners.delete(listener);

    if (typeof window !== "undefined") {
      window.removeEventListener("storage", listener);
    }
  };
}
