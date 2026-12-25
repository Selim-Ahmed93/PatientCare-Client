import type { ReactNode } from "react";
import { AlertCircle } from "lucide-react";

import { cn } from "@/lib/utils";

export const authInputClassName =
  "h-11 rounded-xl border-input bg-white px-3.5 text-sm shadow-xs";

interface FieldHintProps {
  id: string;
  children: ReactNode;
}

export function FieldHint({ id, children }: FieldHintProps) {
  return (
    <p id={id} className="text-xs leading-5 text-muted-foreground">
      {children}
    </p>
  );
}

interface FieldErrorProps {
  id: string;
  message?: string;
}

export function FieldError({ id, message }: FieldErrorProps) {
  if (!message) {
    return null;
  }

  return (
    <p
      id={id}
      role="alert"
      className="flex items-start gap-1.5 text-xs font-medium leading-5 text-destructive"
    >
      <AlertCircle
        aria-hidden="true"
        className="mt-0.5 size-3.5 shrink-0"
      />
      <span>{message}</span>
    </p>
  );
}

interface FormAlertProps {
  message: string;
  className?: string;
}

export function FormAlert({ message, className }: FormAlertProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-2.5 rounded-xl border border-destructive/25 bg-destructive/5 px-3.5 py-3 text-sm text-destructive",
        className
      )}
    >
      <AlertCircle
        aria-hidden="true"
        className="mt-0.5 size-4 shrink-0"
      />
      <p className="leading-5">{message}</p>
    </div>
  );
}
