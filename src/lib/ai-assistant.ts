import { ApiError } from "@/lib/api-client";

export const AI_MESSAGE_MAX_LENGTH = 2000;

const CONTROL_CHARACTER_PATTERN = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;

export const AI_PROMPT_SUGGESTIONS = [
  "How do I book an appointment with a doctor?",
  "What does the Cardiology department focus on?",
  "What should I know before an online consultation?",
] as const;

export type AiChatErrorKind =
  | "rate-limit"
  | "auth"
  | "forbidden"
  | "validation"
  | "service"
  | "network"
  | "unknown";

export interface AiChatErrorInfo {
  kind: AiChatErrorKind;
  title: string;
  message: string;
  code?: string;
  canRetry: boolean;
}

export function getAiMessageValidationError(value: string): string | null {
  const normalizedMessage = value.trim();

  if (!normalizedMessage) {
    return "Enter a message before sending.";
  }

  if (normalizedMessage.length > AI_MESSAGE_MAX_LENGTH) {
    return `Message cannot exceed ${AI_MESSAGE_MAX_LENGTH} characters.`;
  }

  if (CONTROL_CHARACTER_PATTERN.test(normalizedMessage)) {
    return "Message contains unsupported characters.";
  }

  return null;
}

function getApiErrorCode(error: ApiError): string | undefined {
  const payload = error.payload;

  if (payload && typeof payload === "object" && "code" in payload) {
    const { code } = payload as { code?: unknown };

    if (typeof code === "string" && code.trim()) {
      return code.trim();
    }
  }

  return undefined;
}

export function getAiChatErrorInfo(error: Error): AiChatErrorInfo {
  const isApiError = error instanceof ApiError;
  const status = isApiError ? error.status : 0;
  const code = isApiError ? getApiErrorCode(error) : undefined;
  const message = error.message?.trim();

  if (!isApiError) {
    return {
      kind: "service",
      title: "AI response error",
      message:
        message ||
        "The AI assistant returned an invalid response. Please try again.",
      canRetry: true,
    };
  }

  if (status === 429 || code === "AI_RATE_LIMIT_EXCEEDED") {
    return {
      kind: "rate-limit",
      title: "Request limit reached",
      message:
        message ||
        "You have reached the AI assistant request limit. Please try again later.",
      code,
      canRetry: false,
    };
  }

  if (status === 401) {
    return {
      kind: "auth",
      title: "Sign in required",
      message:
        message ||
        "Your session has expired. Please sign in again to use the AI assistant.",
      code,
      canRetry: false,
    };
  }

  if (status === 403) {
    return {
      kind: "forbidden",
      title: "Access unavailable",
      message:
        message ||
        "The AI assistant is available to active patient accounts only.",
      code,
      canRetry: false,
    };
  }

  if (status === 400) {
    return {
      kind: "validation",
      title: "Check your message",
      message: message || "Please enter a valid message and try again.",
      code,
      canRetry: false,
    };
  }

  if (status === 0) {
    return {
      kind: "network",
      title: "Connection problem",
      message:
        message ||
        "Unable to reach the server. Please check your connection and try again.",
      code,
      canRetry: true,
    };
  }

  if (status >= 500 || code?.startsWith("AI_")) {
    return {
      kind: "service",
      title: "AI assistant unavailable",
      message:
        message || "The AI assistant is temporarily unavailable. Please try again later.",
      code,
      canRetry: true,
    };
  }

  return {
    kind: "unknown",
    title: "Message not sent",
    message: message || "The AI assistant couldn't respond. Please try again.",
    code,
    canRetry: true,
  };
}
