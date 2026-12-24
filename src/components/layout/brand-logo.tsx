import Link from "next/link";
import { Stethoscope } from "lucide-react";

import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "default" | "light";
  className?: string;
  showTagline?: boolean;
}

export function BrandLogo({
  variant = "default",
  className,
  showTagline = false,
}: BrandLogoProps) {
  const isLight = variant === "light";

  return (
    <Link
      href="/"
      aria-label={`${siteConfig.name} home`}
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-xl outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        isLight && "focus-visible:ring-white/70 focus-visible:ring-offset-slate-950",
        className
      )}
    >
      <span className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 text-white shadow-sm shadow-teal-900/20 ring-1 ring-teal-900/10">
        <Stethoscope aria-hidden="true" className="size-5" />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-heading text-lg font-bold tracking-tight",
            isLight ? "text-white" : "text-foreground"
          )}
        >
          {siteConfig.name}
        </span>
        {showTagline ? (
          <span
            className={cn(
              "mt-1 text-[11px] font-medium tracking-wide",
              isLight ? "text-slate-400" : "text-muted-foreground"
            )}
          >
            {siteConfig.logo.tagline}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
