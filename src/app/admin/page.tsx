"use client";

import {
  CalendarDays,
  Clock,
  Stethoscope,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";

import {
  MonthlyAppointmentVolumeChart,
  MonthlyRevenueChart,
  PaymentStatusBreakdownChart,
} from "@/components/admin/admin-charts";
import { StatCard } from "@/components/admin/stat-card";
import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminAnalytics, useAdminStats } from "@/hooks/use-admin";
import { formatPaymentAmount } from "@/lib/payment-format";

function formatCount(value: number): string {
  return Number.isFinite(value) ? value.toLocaleString() : "—";
}

function StatsSkeleton() {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Loading dashboard statistics...</span>
      <div
        aria-hidden="true"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="w-full space-y-2.5">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-20" />
              </div>
              <Skeleton className="size-11 shrink-0 rounded-xl" />
            </div>
            <Skeleton className="mt-4 h-3.5 w-full max-w-44" />
          </div>
        ))}
      </div>
    </div>
  );
}

function AnalyticsSkeleton() {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Loading dashboard analytics...</span>
      <div
        aria-hidden="true"
        className="grid gap-5 xl:grid-cols-2"
      >
        {Array.from({ length: 2 }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs"
          >
            <Skeleton className="h-5 w-48" />
            <Skeleton className="mt-2 h-4 w-full max-w-72" />
            <Skeleton className="mt-5 h-72 w-full rounded-xl" />
          </div>
        ))}
        <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs xl:col-span-2">
          <Skeleton className="h-5 w-52" />
          <Skeleton className="mt-2 h-4 w-full max-w-64" />
          <Skeleton className="mt-5 h-72 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export default function AdminOverviewPage() {
  const statsQuery = useAdminStats();
  const analyticsQuery = useAdminAnalytics();

  const stats = statsQuery.data;
  const analytics = analyticsQuery.data;

  const appointmentVolume = analytics?.appointments?.monthlyVolume ?? [];
  const monthlyRevenue = analytics?.payments?.monthlyRevenue ?? [];
  const paymentByStatus = analytics?.payments?.byStatus ?? {};
  const analyticsCurrency = analytics?.payments?.currency;

  const statsErrorDescription =
    statsQuery.error?.message ||
    "We couldn't load the latest dashboard statistics. Please try again.";
  const analyticsErrorDescription =
    analyticsQuery.error?.message ||
    "We couldn't load the latest analytics. Please try again.";

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">
          Administration
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Dashboard overview
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Monitor PatientCare activity across users, doctors, appointments, and
          payments.
        </p>
      </header>

      <section
        aria-labelledby="admin-overview-stats-heading"
        aria-busy={statsQuery.isFetching || undefined}
      >
        <div>
          <h2
            id="admin-overview-stats-heading"
            className="font-heading text-lg font-semibold text-foreground"
          >
            Platform statistics
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Current totals reported by the Backend.
          </p>
        </div>

        <div className="mt-4">
          {statsQuery.isPending ? (
            <StatsSkeleton />
          ) : statsQuery.isError || !stats ? (
            <ErrorState
              title="Unable to load dashboard statistics"
              description={statsErrorDescription}
              onRetry={() => {
                void statsQuery.refetch();
              }}
              isRetrying={statsQuery.isFetching}
              className="rounded-2xl"
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <StatCard
                title="Total users"
                value={formatCount(stats.users.total)}
                icon={<Users aria-hidden="true" />}
                description="Registered PatientCare accounts."
              />
              <StatCard
                title="Active users"
                value={formatCount(stats.users.active)}
                icon={<UserCheck aria-hidden="true" />}
                description="Accounts with active access."
              />
              <StatCard
                title="Total doctors"
                value={formatCount(stats.doctors.total)}
                icon={<Stethoscope aria-hidden="true" />}
                description="Doctor profiles on the platform."
              />
              <StatCard
                title="Pending doctor applications"
                value={formatCount(stats.doctors.pending)}
                icon={<Clock aria-hidden="true" />}
                description="Applications awaiting verification."
              />
              <StatCard
                title="Total appointments"
                value={formatCount(stats.appointments.total)}
                icon={<CalendarDays aria-hidden="true" />}
                description={`${formatCount(
                  stats.appointments.completed
                )} completed · ${formatCount(
                  stats.appointments.cancelled
                )} cancelled.`}
              />
              <StatCard
                title="Paid payment revenue"
                value={formatPaymentAmount(
                  stats.payments.totalRevenue,
                  stats.payments.currency
                )}
                icon={<Wallet aria-hidden="true" />}
                description={`${formatCount(
                  stats.payments.paid
                )} paid payments recorded.`}
              />
            </div>
          )}
        </div>
      </section>

      <section
        aria-labelledby="admin-overview-analytics-heading"
        aria-busy={analyticsQuery.isFetching || undefined}
      >
        <div>
          <h2
            id="admin-overview-analytics-heading"
            className="font-heading text-lg font-semibold text-foreground"
          >
            Analytics
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Platform-wide appointment and payment trends.
          </p>
        </div>

        <div className="mt-4">
          {analyticsQuery.isPending ? (
            <AnalyticsSkeleton />
          ) : analyticsQuery.isError || !analytics ? (
            <ErrorState
              title="Unable to load dashboard analytics"
              description={analyticsErrorDescription}
              onRetry={() => {
                void analyticsQuery.refetch();
              }}
              isRetrying={analyticsQuery.isFetching}
              className="rounded-2xl"
            />
          ) : (
            <div className="grid gap-5 xl:grid-cols-2">
              <MonthlyAppointmentVolumeChart
                data={appointmentVolume}
                description="Appointments recorded per month, with completed and cancelled totals."
              />
              <MonthlyRevenueChart
                data={monthlyRevenue}
                currency={analyticsCurrency}
                description={
                  analyticsCurrency
                    ? `Paid payment revenue in ${analyticsCurrency} per month.`
                    : "Paid payment revenue per month."
                }
              />
              <PaymentStatusBreakdownChart
                data={paymentByStatus}
                currency={analyticsCurrency}
                description="Payment counts and amounts grouped by status."
                className="xl:col-span-2"
              />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
