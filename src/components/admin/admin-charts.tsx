"use client";

import type { ReactNode } from "react";
import {
  Area,
  AreaChart,
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart as RechartsPieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, PieChart, type LucideIcon } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatPaymentAmount, formatPaymentStatus } from "@/lib/payment-format";
import { cn } from "@/lib/utils";
import type {
  AdminAppointmentMonthlyVolume,
  AdminPaymentStatusSummary,
  AdminRevenueMonthly,
} from "@/types/admin";
import type { PaymentStatus } from "@/types/payment";

interface BaseAdminChartProps {
  title?: string;
  description?: string;
  className?: string;
}

export interface MonthlyAppointmentVolumeChartProps extends BaseAdminChartProps {
  data: AdminAppointmentMonthlyVolume[];
}

export interface MonthlyRevenueChartProps extends BaseAdminChartProps {
  data: AdminRevenueMonthly[];
  currency?: string;
}

export interface PaymentStatusBreakdownChartProps extends BaseAdminChartProps {
  data: Partial<Record<PaymentStatus, AdminPaymentStatusSummary>>;
  currency?: string;
}

const TOOLTIP_CONTENT_STYLE = {
  backgroundColor: "var(--card)",
  borderColor: "var(--border)",
  borderRadius: "0.75rem",
  color: "var(--card-foreground)",
  fontSize: "0.75rem",
  boxShadow: "0 8px 24px rgb(15 23 42 / 0.08)",
};

const TOOLTIP_LABEL_STYLE = {
  color: "var(--foreground)",
  fontWeight: 600,
};

const LEGEND_STYLE = {
  fontSize: "0.75rem",
  color: "var(--muted-foreground)",
};

const AXIS_TICK_STYLE = {
  fontSize: "0.75rem",
  fill: "var(--muted-foreground)",
};

const PAYMENT_STATUS_ORDER: PaymentStatus[] = [
  "PAID",
  "PENDING",
  "FAILED",
  "REFUNDED",
];

const PAYMENT_STATUS_COLORS: Record<string, string> = {
  PAID: "var(--chart-3)",
  PENDING: "var(--chart-4)",
  FAILED: "var(--chart-5)",
  REFUNDED: "var(--chart-2)",
};

function ChartCard({
  title,
  description,
  className,
  isEmpty,
  emptyIcon,
  emptyTitle,
  emptyDescription,
  children,
}: BaseAdminChartProps & {
  isEmpty: boolean;
  emptyIcon: LucideIcon;
  emptyTitle: string;
  emptyDescription: string;
  children: ReactNode;
}) {
  return (
    <Card
      className={cn(
        "rounded-2xl border-0 shadow-xs ring-1 ring-border/70",
        className
      )}
    >
      <CardHeader>
        <CardTitle className="font-heading text-base font-semibold text-foreground">
          {title}
        </CardTitle>
        {description ? (
          <CardDescription>{description}</CardDescription>
        ) : null}
      </CardHeader>
      <CardContent>
        {isEmpty ? (
          <EmptyState
            icon={emptyIcon}
            title={emptyTitle}
            description={emptyDescription}
            className="border-0 bg-transparent px-4 py-8 shadow-none"
          />
        ) : (
          <div className="h-72 w-full min-w-0">{children}</div>
        )}
      </CardContent>
    </Card>
  );
}

function formatCount(value: unknown): string {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric.toLocaleString() : "0";
}

export function MonthlyAppointmentVolumeChart({
  data,
  title = "Monthly appointment volume",
  description = "Appointments per month, including completed and cancelled totals.",
  className,
}: MonthlyAppointmentVolumeChartProps) {
  const hasData = Array.isArray(data) && data.length > 0;

  return (
    <ChartCard
      title={title}
      description={description}
      className={className}
      isEmpty={!hasData}
      emptyIcon={BarChart3}
      emptyTitle="No appointment data"
      emptyDescription="Monthly appointment volume will appear here once appointments are recorded."
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={data}
          margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
          accessibilityLayer
        >
          <CartesianGrid
            stroke="var(--border)"
            strokeDasharray="3 3"
            vertical={false}
          />
          <XAxis
            dataKey="month"
            tick={AXIS_TICK_STYLE}
            tickLine={false}
            axisLine={false}
            tickMargin={8}
          />
          <YAxis
            allowDecimals={false}
            width={40}
            tick={AXIS_TICK_STYLE}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => formatCount(value)}
          />
          <Tooltip
            contentStyle={TOOLTIP_CONTENT_STYLE}
            labelStyle={TOOLTIP_LABEL_STYLE}
            cursor={{ fill: "var(--accent)", opacity: 0.4 }}
            formatter={(value) => formatCount(value)}
          />
          <Legend wrapperStyle={LEGEND_STYLE} iconType="circle" />
          <Bar
            dataKey="count"
            name="Total appointments"
            fill="var(--chart-1)"
            radius={[6, 6, 0, 0]}
            maxBarSize={36}
          />
          <Line
            type="monotone"
            dataKey="completed"
            name="Completed"
            stroke="var(--chart-3)"
            strokeWidth={2}
            dot={{ r: 2 }}
            activeDot={{ r: 4 }}
          />
          <Line
            type="monotone"
            dataKey="cancelled"
            name="Cancelled"
            stroke="var(--chart-5)"
            strokeWidth={2}
            dot={{ r: 2 }}
            activeDot={{ r: 4 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function MonthlyRevenueChart({
  data,
  currency,
  title = "Monthly revenue",
  description = "Revenue from paid payments per month.",
  className,
}: MonthlyRevenueChartProps) {
  const hasData = Array.isArray(data) && data.length > 0;

  return (
    <ChartCard
      title={title}
      description={description}
      className={className}
      isEmpty={!hasData}
      emptyIcon={BarChart3}
      emptyTitle="No revenue data"
      emptyDescription="Monthly revenue will appear here once paid payments are recorded."
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
          accessibilityLayer
        >
          <CartesianGrid
            stroke="var(--border)"
            strokeDasharray="3 3"
            vertical={false}
          />
          <XAxis
            dataKey="month"
            tick={AXIS_TICK_STYLE}
            tickLine={false}
            axisLine={false}
            tickMargin={8}
          />
          <YAxis
            width={76}
            tick={AXIS_TICK_STYLE}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) =>
              formatPaymentAmount(Number(value), currency)
            }
          />
          <Tooltip
            contentStyle={TOOLTIP_CONTENT_STYLE}
            labelStyle={TOOLTIP_LABEL_STYLE}
            cursor={{ stroke: "var(--border)", strokeWidth: 1 }}
            formatter={(value, name) =>
              name === "Payments"
                ? [formatCount(value), String(name)]
                : [formatPaymentAmount(Number(value), currency), String(name)]
            }
          />
          <Legend wrapperStyle={LEGEND_STYLE} iconType="circle" />
          <Area
            type="monotone"
            dataKey="revenue"
            name="Revenue"
            stroke="var(--chart-1)"
            strokeWidth={2}
            fill="var(--chart-1)"
            fillOpacity={0.15}
            activeDot={{ r: 4 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

interface PaymentStatusSlice {
  status: PaymentStatus;
  name: string;
  value: number;
  amount: number;
}

export function PaymentStatusBreakdownChart({
  data,
  currency,
  title = "Payment status breakdown",
  description = "Distribution of payments by status.",
  className,
}: PaymentStatusBreakdownChartProps) {
  const slices: PaymentStatusSlice[] = PAYMENT_STATUS_ORDER.flatMap(
    (status) => {
      const summary = data?.[status];

      if (!summary || summary.count <= 0) {
        return [];
      }

      return [
        {
          status,
          name: formatPaymentStatus(status),
          value: summary.count,
          amount: summary.amount,
        },
      ];
    }
  );

  return (
    <ChartCard
      title={title}
      description={description}
      className={className}
      isEmpty={slices.length === 0}
      emptyIcon={PieChart}
      emptyTitle="No payment data"
      emptyDescription="Payment status breakdown will appear here once payments are recorded."
    >
      <ResponsiveContainer width="100%" height="100%">
        <RechartsPieChart accessibilityLayer>
          <Tooltip
            contentStyle={TOOLTIP_CONTENT_STYLE}
            labelStyle={TOOLTIP_LABEL_STYLE}
            formatter={(value, name, item) => {
              const payload = item?.payload as
                | PaymentStatusSlice
                | undefined;

              return [
                `${formatCount(value)} payments${
                  payload
                    ? ` · ${formatPaymentAmount(payload.amount, currency)}`
                    : ""
                }`,
                String(name),
              ];
            }}
          />
          <Legend wrapperStyle={LEGEND_STYLE} iconType="circle" />
          <Pie
            data={slices}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="45%"
            innerRadius="52%"
            outerRadius="80%"
            paddingAngle={2}
            stroke="var(--card)"
            strokeWidth={2}
          >
            {slices.map((slice) => (
              <Cell
                key={slice.status}
                fill={
                  PAYMENT_STATUS_COLORS[slice.status] ?? "var(--chart-1)"
                }
              />
            ))}
          </Pie>
        </RechartsPieChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
