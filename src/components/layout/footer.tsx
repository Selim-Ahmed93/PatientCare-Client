import Link from "next/link";
import { HeartPulse } from "lucide-react";

import { BrandLogo } from "@/components/layout/brand-logo";
import {
  footerLegalLinks,
  footerQuickLinks,
  healthDisclaimer,
  siteConfig,
} from "@/config/site";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-800 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr]">
          <div className="max-w-sm">
            <BrandLogo variant="light" />
            <p className="mt-4 text-sm leading-6 text-slate-400">
              {siteConfig.description}
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-teal-400/20 bg-teal-400/10 px-3 py-1.5 text-xs font-medium text-teal-200">
              <HeartPulse aria-hidden="true" className="size-3.5" />
              Care, made clearer.
            </p>
          </div>

          <div>
            <h2 className="font-heading text-sm font-semibold uppercase tracking-wider text-white">
              Explore
            </h2>
            <ul className="mt-4 space-y-2.5">
              {footerQuickLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="rounded-md text-sm text-slate-400 transition-colors hover:text-teal-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-heading text-sm font-semibold uppercase tracking-wider text-white">
              Legal
            </h2>
            <ul className="mt-4 space-y-2.5">
              {footerLegalLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="rounded-md text-sm text-slate-400 transition-colors hover:text-teal-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-6">
          <div className="max-w-4xl">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Medical disclaimer
            </h2>
            <p className="mt-2 text-xs leading-6 text-slate-400">
              {healthDisclaimer}
            </p>
          </div>
          <p className="mt-6 text-sm text-slate-500">
            © {siteConfig.name}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
