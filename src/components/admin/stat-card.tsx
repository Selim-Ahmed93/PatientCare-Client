import type { ReactNode } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: ReactNode;
  icon: ReactNode;
  description?: string;
  className?: string;
}

export function StatCard({
  title,
  value,
  icon,
  description,
  className,
}: StatCardProps) {
  return (
    <Card
      className={cn(
        "rounded-2xl border-0 shadow-xs ring-1 ring-border/70",
        className
      )}
    >
      <CardHeader className="flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {title}
          </CardTitle>
          <p className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {value}
          </p>
        </div>
        <span
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary ring-1 ring-primary/10 [&>svg]:size-5"
        >
          {icon}
        </span>
      </CardHeader>
      {description ? (
        <CardContent>
          <CardDescription className="text-xs leading-5">
            {description}
          </CardDescription>
        </CardContent>
      ) : null}
    </Card>
  );
}
