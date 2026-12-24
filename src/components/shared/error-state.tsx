"use client";

import { AlertCircle, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ErrorStateProps {
  title: string;
  description?: string;
  onRetry?: () => void;
  isRetrying?: boolean;
  className?: string;
}

export function ErrorState({
  title,
  description,
  onRetry,
  isRetrying = false,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-destructive/20 bg-destructive/5 px-6 py-12 text-center",
        className
      )}
    >
      <span className="flex size-12 items-center justify-center rounded-2xl bg-white text-destructive shadow-xs ring-1 ring-destructive/10">
        <AlertCircle aria-hidden="true" className="size-6" />
      </span>
      <h3 className="mt-4 font-heading text-base font-semibold text-foreground">
        {title}
      </h3>
      {description ? (
        <p className="mt-1.5 max-w-md text-sm leading-6 text-muted-foreground">
          {description}
        </p>
      ) : null}
      {onRetry ? (
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={onRetry}
          disabled={isRetrying}
          className="mt-5 h-10 rounded-xl bg-white px-4 text-sm font-semibold"
        >
          <RefreshCw
            aria-hidden="true"
            className={cn("size-4", isRetrying && "animate-spin")}
          />
          {isRetrying ? "Retrying..." : "Try again"}
        </Button>
      ) : null}
    </div>
  );
}
