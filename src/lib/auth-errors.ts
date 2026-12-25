export type AuthAction = "login" | "register" | "social" | "sign-out";

const NETWORK_ERROR_PATTERN =
  /failed to fetch|networkerror|load failed|fetch failed|unable to reach/i;

const FALLBACK_MESSAGES: Record<AuthAction, string> = {
  login: "Unable to sign you in right now. Please try again.",
  register: "We couldn't create your account right now. Please try again.",
  social: "Unable to start Google sign-in right now. Please try again.",
  "sign-out": "Unable to sign you out right now. Please try again.",
};

const NETWORK_FALLBACK_MESSAGE =
  "Unable to reach the server. Please check your connection and try again.";

interface AuthErrorLike {
  code?: unknown;
  message?: unknown;
  status?: unknown;
  statusText?: unknown;
}

function asAuthError(error: unknown): AuthErrorLike | null {
  if (!error || typeof error !== "object") {
    return null;
  }

  return error as AuthErrorLike;
}

function readString(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed || undefined;
}

function readStatus(error: AuthErrorLike): number | undefined {
  return typeof error.status === "number" ? error.status : undefined;
}

function isNetworkError(error: AuthErrorLike): boolean {
  if (readStatus(error) === 0) {
    return true;
  }

  const message =
    readString(error.message) ?? readString(error.statusText) ?? "";

  return NETWORK_ERROR_PATTERN.test(message);
}

function normalizeCode(code: string | undefined): string | undefined {
  return code?.toUpperCase();
}

/**
 * Turns BetterAuth / fetch errors into user-facing messages.
 * Backend hook messages are preserved where they are specific.
 */
export function getAuthErrorMessage(
  error: unknown,
  action: AuthAction
): string {
  const authError = asAuthError(error);

  if (!authError) {
    return FALLBACK_MESSAGES[action];
  }

  if (isNetworkError(authError)) {
    return NETWORK_FALLBACK_MESSAGE;
  }

  const status = readStatus(authError);
  const code = normalizeCode(readString(authError.code));
  const message = readString(authError.message);

  if (status === 429) {
    return "Too many attempts. Please wait a moment and try again.";
  }

  if (action === "login") {
    if (
      status === 400 ||
      status === 401 ||
      code === "INVALID_EMAIL_OR_PASSWORD" ||
      code === "INVALID_EMAIL" ||
      code === "INVALID_PASSWORD" ||
      code === "USER_NOT_FOUND"
    ) {
      return "Invalid email or password. Please check your details and try again.";
    }

    return message ?? FALLBACK_MESSAGES[action];
  }

  if (action === "register") {
    if (
      code === "USER_ALREADY_EXISTS" ||
      code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL" ||
      (message !== undefined && /already exists/i.test(message))
    ) {
      return "An account with this email already exists. Try signing in instead.";
    }

    if (
      code === "INVALID_EMAIL" ||
      (message !== undefined && /invalid email/i.test(message))
    ) {
      return "Enter a valid email address.";
    }

    if (code === "PASSWORD_TOO_SHORT" || code === "PASSWORD_TOO_LONG") {
      return message ?? "Password must be between 6 and 128 characters.";
    }

    return message ?? FALLBACK_MESSAGES[action];
  }

  if (action === "social") {
    if (code === "PROVIDER_NOT_FOUND") {
      return "Google sign-in is not available right now.";
    }

    return message ?? FALLBACK_MESSAGES[action];
  }

  return message ?? FALLBACK_MESSAGES[action];
}
