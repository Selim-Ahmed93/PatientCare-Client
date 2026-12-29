"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import Link from "next/link";
import {
  AlertCircle,
  Bot,
  Clock,
  Gauge,
  Info,
  LoaderCircle,
  MessageSquareText,
  RotateCcw,
  SendHorizontal,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Trash2,
  UserRound,
} from "lucide-react";

import { AiResponseCard } from "@/components/ai-assistant/ai-response-card";
import { Button, buttonVariants } from "@/components/ui/button";
import { useAiChat } from "@/hooks/use-ai-chat";
import {
  AI_MESSAGE_MAX_LENGTH,
  AI_PROMPT_SUGGESTIONS,
  getAiChatErrorInfo,
  getAiMessageValidationError,
  type AiChatErrorInfo,
} from "@/lib/ai-assistant";
import { buildAuthHref } from "@/lib/auth-redirect";
import { cn } from "@/lib/utils";
import type { AiChatData } from "@/types/ai";

interface ChatExchange {
  id: string;
  message: string;
  response: AiChatData;
}

interface RequestErrorState {
  info: AiChatErrorInfo;
  failedMessage: string;
}

function UserMessageBubble({ message }: { message: string }) {
  return (
    <div className="flex items-start justify-end gap-2.5">
      <div className="max-w-[min(85%,42rem)] rounded-2xl rounded-tr-md bg-primary px-4 py-3 text-primary-foreground shadow-xs">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-primary-foreground/80">
          You
        </p>
        <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6">
          {message}
        </p>
      </div>
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground ring-1 ring-border/70"
      >
        <UserRound className="size-4" />
      </span>
    </div>
  );
}

function AssistantAvatar() {
  return (
    <span
      aria-hidden="true"
      className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent text-primary ring-1 ring-primary/10"
    >
      <Bot className="size-4" />
    </span>
  );
}

function EmptyConversation({
  onSelectPrompt,
}: {
  onSelectPrompt: (prompt: string) => void;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-muted/20 px-5 py-10 text-center sm:px-8">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-primary ring-1 ring-primary/10">
        <MessageSquareText aria-hidden="true" className="size-6" />
      </span>
      <h2 className="mt-4 font-heading text-lg font-semibold text-foreground">
        Ask a question to get started
      </h2>
      <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
        Ask for general health information, help understanding a department, or
        guidance on using PatientCare. Responses come directly from the
        PatientCare AI Backend.
      </p>

      <div className="mt-6 w-full max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Try asking
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {AI_PROMPT_SUGGESTIONS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => onSelectPrompt(prompt)}
              className="rounded-full border border-border/80 bg-white px-3.5 py-2 text-left text-xs font-medium leading-5 text-foreground shadow-xs transition-colors hover:border-primary/40 hover:bg-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function RequestErrorCard({
  errorState,
  onRetry,
}: {
  errorState: RequestErrorState;
  onRetry: () => void;
}) {
  const { info } = errorState;
  const isRateLimit = info.kind === "rate-limit";
  const loginHref = buildAuthHref("/login", "/ai-assistant");

  return (
    <div
      role="alert"
      className={cn(
        "rounded-2xl border px-4 py-4",
        isRateLimit
          ? "border-amber-200 bg-amber-50 text-amber-950"
          : "border-destructive/20 bg-destructive/5 text-foreground"
      )}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-xl ring-1",
            isRateLimit
              ? "bg-white text-amber-700 ring-amber-200"
              : "bg-white text-destructive ring-destructive/10"
          )}
        >
          {isRateLimit ? (
            <Clock className="size-4" />
          ) : (
            <AlertCircle className="size-4" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p
            className={cn(
              "font-heading text-sm font-semibold",
              isRateLimit ? "text-amber-950" : "text-foreground"
            )}
          >
            {info.title}
          </p>
          <p
            className={cn(
              "mt-1 text-sm leading-6",
              isRateLimit ? "text-amber-900" : "text-muted-foreground"
            )}
          >
            {info.message}
          </p>

          {info.code ? (
            <p className="mt-2 text-[11px] text-muted-foreground">
              Reference: <code>{info.code}</code>
            </p>
          ) : null}

          <div className="mt-3 flex flex-wrap gap-2">
            {info.kind === "auth" ? (
              <Link
                href={loginHref}
                prefetch={false}
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "h-8 rounded-lg bg-white px-3 text-xs font-semibold"
                )}
              >
                Sign in again
              </Link>
            ) : null}

            {info.canRetry ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onRetry}
                className="h-8 rounded-lg bg-white px-3 text-xs font-semibold"
              >
                <RotateCcw aria-hidden="true" className="size-3.5" />
                Try again
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AiAssistantChat() {
  const messageInputId = useId();
  const messageHelpId = `${messageInputId}-help`;
  const messageErrorId = `${messageInputId}-error`;

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const nextExchangeNumberRef = useRef(0);

  const [input, setInput] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<RequestErrorState | null>(
    null
  );
  const [exchanges, setExchanges] = useState<ChatExchange[]>([]);
  const [pendingMessage, setPendingMessage] = useState<string | null>(null);

  const sendMessageMutation = useAiChat();
  const isPending = sendMessageMutation.isPending;

  useEffect(() => {
    if (exchanges.length === 0 && !isPending && !requestError) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    endRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "nearest",
    });
  }, [exchanges.length, isPending, requestError]);

  const submitMessage = (rawMessage: string) => {
    if (isPending) {
      return;
    }

    const messageValidationError = getAiMessageValidationError(rawMessage);

    if (messageValidationError) {
      setValidationError(messageValidationError);
      setRequestError(null);
      textareaRef.current?.focus();
      return;
    }

    const message = rawMessage.trim();

    setValidationError(null);
    setRequestError(null);
    setPendingMessage(message);

    sendMessageMutation.mutate(message, {
      onSuccess: (response) => {
        nextExchangeNumberRef.current += 1;
        setExchanges((current) => [
          ...current,
          {
            id: `exchange-${nextExchangeNumberRef.current}`,
            message,
            response,
          },
        ]);
        setInput("");
        setPendingMessage(null);
      },
      onError: (error) => {
        setPendingMessage(null);
        setRequestError({
          info: getAiChatErrorInfo(error),
          failedMessage: message,
        });
      },
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitMessage(input);
  };

  const handleTextareaKeyDown = (
    event: KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();

      if (!isPending) {
        formRef.current?.requestSubmit();
      }
    }
  };

  const handleInputChange = (value: string) => {
    setInput(value.slice(0, AI_MESSAGE_MAX_LENGTH));

    if (validationError) {
      setValidationError(null);
    }

    if (requestError) {
      setRequestError(null);
    }
  };

  const handleClearConversation = () => {
    if (isPending) {
      return;
    }

    setExchanges([]);
    setInput("");
    setValidationError(null);
    setRequestError(null);
    setPendingMessage(null);
    textareaRef.current?.focus();
  };

  const showEmptyConversation =
    exchanges.length === 0 && !isPending && !requestError;
  const showConversation =
    exchanges.length > 0 || (isPending && Boolean(pendingMessage));

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0">
        <div className="overflow-hidden rounded-3xl border border-border/70 bg-card shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 bg-white px-4 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary ring-1 ring-primary/10"
              >
                <Bot className="size-5" />
              </span>
              <div className="min-w-0">
                <h2 className="font-heading text-base font-semibold text-foreground">
                  PatientCare AI Assistant
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  General health information and platform guidance
                </p>
              </div>
            </div>

            {exchanges.length > 0 ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClearConversation}
                disabled={isPending}
                className="h-8 rounded-lg px-2.5 text-xs font-semibold"
              >
                <Trash2 aria-hidden="true" className="size-3.5" />
                Clear chat
              </Button>
            ) : null}
          </div>

          <div
            className="p-4 sm:p-6"
            aria-busy={isPending || undefined}
          >
            {showEmptyConversation ? (
              <EmptyConversation onSelectPrompt={submitMessage} />
            ) : null}

            {showConversation ? (
              <ol aria-label="Conversation history" className="space-y-6">
                {exchanges.map((exchange) => (
                  <li key={exchange.id} className="space-y-4">
                    <UserMessageBubble message={exchange.message} />

                    <div className="flex items-start gap-2.5 sm:gap-3">
                      <AssistantAvatar />
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-primary">
                          PatientCare AI
                        </p>
                        <div className="mt-2">
                          <AiResponseCard response={exchange.response} />
                        </div>
                      </div>
                    </div>
                  </li>
                ))}

                {isPending && pendingMessage ? (
                  <li className="space-y-4">
                    <UserMessageBubble message={pendingMessage} />

                    <div className="flex items-start gap-2.5 sm:gap-3">
                      <AssistantAvatar />
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-primary">
                          PatientCare AI
                        </p>
                        <div
                          role="status"
                          aria-live="polite"
                          className="mt-2 inline-flex items-center gap-2 rounded-2xl rounded-tl-md border border-border/80 bg-white px-4 py-3 text-sm text-muted-foreground shadow-xs"
                        >
                          <LoaderCircle
                            aria-hidden="true"
                            className="size-4 animate-spin text-primary"
                          />
                          Generating a response...
                        </div>
                      </div>
                    </div>
                  </li>
                ) : null}
              </ol>
            ) : null}

            {requestError ? (
              <div
                className={cn(
                  showConversation ? "mt-5" : undefined
                )}
              >
                <RequestErrorCard
                  errorState={requestError}
                  onRetry={() => submitMessage(requestError.failedMessage)}
                />
              </div>
            ) : null}

            <div ref={endRef} />
          </div>

          <form
            ref={formRef}
            onSubmit={handleSubmit}
            noValidate
            className="border-t border-border/70 bg-muted/20 p-4 sm:p-5"
          >
            <div
              className={cn(
                "rounded-2xl border bg-white p-3 shadow-xs transition-colors focus-within:ring-2",
                validationError
                  ? "border-destructive/50 focus-within:border-destructive focus-within:ring-destructive/15"
                  : "border-border/80 focus-within:border-primary/40 focus-within:ring-primary/15"
              )}
            >
              <label
                htmlFor={messageInputId}
                className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
              >
                Your message
              </label>
              <textarea
                ref={textareaRef}
                id={messageInputId}
                name="message"
                value={input}
                onChange={(event) => handleInputChange(event.target.value)}
                onKeyDown={handleTextareaKeyDown}
                rows={3}
                maxLength={AI_MESSAGE_MAX_LENGTH}
                disabled={isPending}
                aria-invalid={validationError ? true : undefined}
                aria-describedby={
                  validationError
                    ? `${messageHelpId} ${messageErrorId}`
                    : messageHelpId
                }
                placeholder="Ask a general health question or how PatientCare works..."
                className="mt-2 min-h-20 w-full resize-y border-0 bg-transparent p-0 text-sm leading-6 text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>

            <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div
                  id={messageHelpId}
                  className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground"
                >
                  <span>Enter to send · Shift+Enter for a new line.</span>
                  <span aria-hidden="true">
                    {input.length}/{AI_MESSAGE_MAX_LENGTH}
                  </span>
                </div>

                {validationError ? (
                  <p
                    id={messageErrorId}
                    role="alert"
                    className="mt-1.5 flex items-start gap-1.5 text-xs leading-5 text-destructive"
                  >
                    <AlertCircle
                      aria-hidden="true"
                      className="mt-0.5 size-3.5 shrink-0"
                    />
                    <span>{validationError}</span>
                  </p>
                ) : null}
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={isPending}
                className="h-10 shrink-0 rounded-xl px-4 text-sm font-semibold shadow-sm shadow-primary/20 hover:bg-primary/90"
              >
                {isPending ? (
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-4 animate-spin"
                  />
                ) : (
                  <SendHorizontal aria-hidden="true" className="size-4" />
                )}
                {isPending ? "Sending..." : "Send message"}
              </Button>
            </div>
          </form>
        </div>
      </div>

      <aside aria-label="About the AI assistant" className="space-y-4">
        <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-primary ring-1 ring-primary/10"
            >
              <Sparkles className="size-4" />
            </span>
            <h2 className="font-heading text-sm font-semibold text-foreground">
              How it helps
            </h2>
          </div>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground">
            <li className="flex items-start gap-2.5">
              <MessageSquareText
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-primary"
              />
              <span>Share general, educational health information.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Stethoscope
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-primary"
              />
              <span>
                Suggest a relevant active department and real doctors with
                available slots when appropriate.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Info
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-primary"
              />
              <span>Help explain how to use PatientCare and book care.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Gauge
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-primary"
              />
              <span>Requests are rate-limited per patient account.</span>
            </li>
          </ul>
        </section>

        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-950">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white text-amber-700 ring-1 ring-amber-200"
            >
              <ShieldAlert className="size-4" />
            </span>
            <h2 className="font-heading text-sm font-semibold text-amber-950">
              Safety first
            </h2>
          </div>
          <p className="mt-3 text-xs leading-5 text-amber-900">
            The assistant provides general health information only. It does not
            diagnose conditions, prescribe medication, or replace a qualified
            healthcare professional.
          </p>
          <p className="mt-2 text-xs font-medium leading-5 text-amber-950">
            For urgent or emergency symptoms, contact local emergency services
            or visit the nearest emergency department immediately.
          </p>
        </section>

        <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-primary ring-1 ring-primary/10"
            >
              <ShieldCheck className="size-4" />
            </span>
            <h2 className="font-heading text-sm font-semibold text-foreground">
              Private by design
            </h2>
          </div>
          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            Available only to signed-in patient accounts. Your conversation is
            kept only in this browser tab and is not saved by this page.
          </p>
        </section>
      </aside>
    </div>
  );
}


