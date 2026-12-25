import type { ReactNode } from "react";
import { BadgeCheck, CalendarCheck, HeartPulse, ShieldCheck } from "lucide-react";

const AUTH_HIGHLIGHTS = [
  {
    icon: CalendarCheck,
    title: "Appointments in one place",
    description: "Keep upcoming visits and care history easy to find.",
  },
  {
    icon: BadgeCheck,
    title: "Verified specialists",
    description: "Browse trusted doctors by department, fee, and city.",
  },
  {
    icon: HeartPulse,
    title: "Care that stays connected",
    description: "Manage your health journey from any device.",
  },
];

interface AuthShellProps {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
}: AuthShellProps) {
  return (
    <section className="relative overflow-hidden border-b border-border/60 bg-gradient-to-br from-accent/60 via-background to-secondary/70 py-10 md:py-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(15,118,110,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,118,110,0.05)_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
        <div className="absolute -left-24 top-0 size-72 rounded-full bg-teal-300/20 blur-3xl" />
        <div className="absolute -right-20 top-0 size-96 rounded-full bg-sky-300/25 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-stretch gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          <aside className="relative hidden overflow-hidden rounded-3xl bg-gradient-to-br from-teal-700 via-teal-600 to-sky-600 p-8 text-white shadow-xl shadow-teal-900/15 lg:flex lg:flex-col lg:justify-between xl:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
            >
              <div className="absolute -right-16 -top-20 size-64 rounded-full border-[28px] border-white/10" />
              <div className="absolute -bottom-24 -left-16 size-72 rounded-full border-[28px] border-white/10" />
            </div>

            <div className="relative">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-teal-50 ring-1 ring-white/20">
                <ShieldCheck aria-hidden="true" className="size-3.5" />
                Secure PatientCare account
              </span>
              <h2 className="mt-5 font-heading text-3xl font-bold leading-tight tracking-tight text-white">
                Your care journey, all in one place.
              </h2>
              <p className="mt-3 text-sm leading-6 text-teal-50/90">
                Sign in to keep your appointments, preferred specialists, and
                care details together in one secure account.
              </p>
            </div>

            <ul className="relative mt-10 space-y-5">
              {AUTH_HIGHLIGHTS.map(
                ({ icon: Icon, title: itemTitle, description: itemDescription }) => (
                  <li key={itemTitle} className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white ring-1 ring-white/20">
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {itemTitle}
                      </p>
                      <p className="mt-0.5 text-xs leading-5 text-teal-50/80">
                        {itemDescription}
                      </p>
                    </div>
                  </li>
                )
              )}
            </ul>

            <p className="relative mt-10 text-xs leading-5 text-teal-100/80">
              Sign-in is handled securely by PatientCare.
            </p>
          </aside>

          <div className="flex flex-col justify-center">
            <div className="rounded-3xl border border-border/80 bg-white/95 p-6 shadow-[0_30px_70px_-35px_rgba(15,118,110,0.35)] backdrop-blur-sm sm:p-8">
              <header className="text-center sm:text-left">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                  {eyebrow}
                </p>
                <h1
                  id="auth-page-title"
                  className="mt-2 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
                >
                  {title}
                </h1>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {description}
                </p>
              </header>
              <div className="mt-6">{children}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
