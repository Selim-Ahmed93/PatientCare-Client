import {
  APPOINTMENT_STATUSES,
  APPOINTMENT_STATUS_FILTERS,
  type AppointmentStatusFilter,
} from "@/types/appointment";

export const APPOINTMENT_LIST_PAGE_SIZE = 10;

export const APPOINTMENT_LIST_TABS = [
  "pending",
  "upcoming",
  "history",
  "all",
] as const;

export type AppointmentListTab =
  (typeof APPOINTMENT_LIST_TABS)[number];

export interface AppointmentListState {
  tab: AppointmentListTab;
  status: AppointmentStatusFilter;
  page: number;
}

export interface AppointmentListTabOption {
  value: AppointmentListTab;
  label: string;
  description: string;
}

export const APPOINTMENT_LIST_TAB_OPTIONS: AppointmentListTabOption[] = [
  {
    value: "pending",
    label: "Awaiting payment",
    description:
      "Reservations awaiting payment. These holds are not confirmed appointments.",
  },
  {
    value: "upcoming",
    label: "Upcoming",
    description:
      "Confirmed appointments scheduled in the future.",
  },
  {
    value: "history",
    label: "History",
    description:
      "Completed, cancelled, and expired appointments.",
  },
  {
    value: "all",
    label: "All appointments",
    description:
      "Every appointment for your patient account, with a status filter.",
  },
];

export const APPOINTMENT_STATUS_FILTER_OPTIONS: Array<{
  value: AppointmentStatusFilter;
  label: string;
}> = [
  { value: "ALL", label: "All statuses" },
  { value: "PENDING_PAYMENT", label: "Pending payment" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "IN_PROGRESS", label: "In progress" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "EXPIRED", label: "Expired" },
];

const TAB_SET = new Set<string>(APPOINTMENT_LIST_TABS);
const STATUS_FILTER_SET = new Set<string>(
  APPOINTMENT_STATUS_FILTERS
);

export function isAppointmentListTab(
  value: unknown
): value is AppointmentListTab {
  return typeof value === "string" && TAB_SET.has(value);
}

export function isAppointmentStatusFilter(
  value: unknown
): value is AppointmentStatusFilter {
  return typeof value === "string" && STATUS_FILTER_SET.has(value);
}

export function isAppointmentStatusValue(
  value: unknown
): boolean {
  return (
    typeof value === "string" &&
    (APPOINTMENT_STATUSES as readonly string[]).includes(value)
  );
}

function parsePageParam(value: string | null): number {
  if (!value) {
    return 1;
  }

  const parsed = Number(value);

  return Number.isSafeInteger(parsed) && parsed >= 1 ? parsed : 1;
}

export function parseAppointmentListParams(
  searchParams: URLSearchParams
): AppointmentListState {
  const rawTab = searchParams.get("tab");
  const tab: AppointmentListTab = isAppointmentListTab(rawTab)
    ? rawTab
    : "pending";
  const rawStatus = searchParams.get("status");
  const status: AppointmentStatusFilter =
    tab === "all" && isAppointmentStatusFilter(rawStatus)
      ? rawStatus
      : "ALL";

  return {
    tab,
    status,
    page: parsePageParam(searchParams.get("page")),
  };
}

export function buildAppointmentListHref(
  state: AppointmentListState
): string {
  const searchParams = new URLSearchParams();

  if (state.tab !== "pending") {
    searchParams.set("tab", state.tab);
  }

  if (state.page > 1) {
    searchParams.set("page", String(state.page));
  }

  if (state.tab === "all" && state.status !== "ALL") {
    searchParams.set("status", state.status);
  }

  const query = searchParams.toString();

  return query ? `/appointments?${query}` : "/appointments";
}
