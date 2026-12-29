"use client";

import { useId, useMemo, useState, type FormEvent } from "react";
import {
  RotateCcw,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";

import { AdminTable, type AdminTableColumn } from "@/components/admin/admin-table";
import {
  AdminUserMutationDialog,
  type AdminUserMutationAction,
} from "@/components/admin/admin-user-mutation-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAdminUsers } from "@/hooks/use-admin";
import { authClient } from "@/lib/auth-client";
import { getRoleLabel } from "@/lib/auth-display";
import { cn } from "@/lib/utils";
import type {
  AdminAccountStatus,
  AdminUser,
  AdminUsersQueryParams,
} from "@/types/admin";
import type { UserRole } from "@/types/auth";

const ADMIN_USERS_PAGE_SIZE = 10;
const ALL_FILTER_VALUE = "ALL";

type RoleFilter = UserRole | typeof ALL_FILTER_VALUE;
type StatusFilter = AdminAccountStatus | typeof ALL_FILTER_VALUE;

interface DialogState {
  user: AdminUser;
  action: AdminUserMutationAction;
}

const ROLE_FILTER_OPTIONS: Array<{ label: string; value: RoleFilter }> = [
  { label: "All roles", value: ALL_FILTER_VALUE },
  { label: "Patient (USER)", value: "USER" },
  { label: "Operator (OPERATOR)", value: "OPERATOR" },
  { label: "Administrator (ADMIN)", value: "ADMIN" },
];

const STATUS_FILTER_OPTIONS: Array<{ label: string; value: StatusFilter }> = [
  { label: "All statuses", value: ALL_FILTER_VALUE },
  { label: "Active", value: "ACTIVE" },
  { label: "Suspended", value: "SUSPENDED" },
];

const REGISTRATION_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
});

function formatRegistrationDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return REGISTRATION_DATE_FORMATTER.format(date);
}

function getRoleBadgeVariant(role: UserRole) {
  if (role === "ADMIN") {
    return "default" as const;
  }

  if (role === "OPERATOR") {
    return "secondary" as const;
  }

  return "outline" as const;
}

function getStatusLabel(status: AdminAccountStatus): string {
  return status === "ACTIVE" ? "Active" : "Suspended";
}

export default function AdminUsersPage() {
  const { data: session } = authClient.useSession();
  const currentUserId = session?.user?.id ?? null;

  const searchId = useId();
  const roleFilterLabelId = useId();
  const statusFilterLabelId = useId();

  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>(ALL_FILTER_VALUE);
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>(ALL_FILTER_VALUE);
  const [page, setPage] = useState(1);
  const [dialogState, setDialogState] = useState<DialogState | null>(null);

  const queryParams = useMemo<AdminUsersQueryParams>(
    () => ({
      page,
      limit: ADMIN_USERS_PAGE_SIZE,
      ...(search ? { search } : {}),
      ...(roleFilter !== ALL_FILTER_VALUE ? { role: roleFilter } : {}),
      ...(statusFilter !== ALL_FILTER_VALUE
        ? { status: statusFilter }
        : {}),
    }),
    [page, roleFilter, search, statusFilter]
  );

  const usersQuery = useAdminUsers(queryParams);

  const users = usersQuery.data?.users ?? [];
  const pagination = usersQuery.data?.pagination;
  const total = pagination?.total ?? 0;
  const currentPage = pagination?.page ?? page;
  const totalPages = pagination?.totalPages ?? 0;
  const hasLoadedData = Boolean(usersQuery.data);
  const hasActiveFilters =
    search.length > 0 ||
    roleFilter !== ALL_FILTER_VALUE ||
    statusFilter !== ALL_FILTER_VALUE;
  const isOutOfRange =
    !usersQuery.isPending &&
    !usersQuery.isError &&
    total > 0 &&
    currentPage > totalPages;

  const roleFilterItems = ROLE_FILTER_OPTIONS.map((option) => ({ ...option }));
  const statusFilterItems = STATUS_FILTER_OPTIONS.map((option) => ({
    ...option,
  }));

  const resetFilters = () => {
    setSearchDraft("");
    setSearch("");
    setRoleFilter(ALL_FILTER_VALUE);
    setStatusFilter(ALL_FILTER_VALUE);
    setPage(1);
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSearch(searchDraft.trim());
    setPage(1);
  };

  const openMutationDialog = (
    user: AdminUser,
    action: AdminUserMutationAction
  ) => {
    if (!currentUserId || user.id === currentUserId) {
      return;
    }

    setDialogState({ user, action });
  };

  let resultSummary = "Loading users...";

  if (usersQuery.isError && !hasLoadedData) {
    resultSummary = "Users could not be loaded.";
  } else if (!usersQuery.isPending) {
    if (total === 0) {
      resultSummary = hasActiveFilters
        ? "No users match the current search and filters."
        : "No users found.";
    } else {
      resultSummary = `Showing ${users.length} of ${total} ${
        total === 1 ? "user" : "users"
      }.`;
    }
  }

  const columns: AdminTableColumn<AdminUser>[] = [
    {
      id: "name",
      header: "Name",
      isRowHeader: true,
      cell: (user) => {
        const isSelf = user.id === currentUserId;

        return (
          <div className="flex min-w-0 items-center gap-2">
            <span className="max-w-44 truncate font-semibold text-foreground">
              {user.name?.trim() || "Unnamed user"}
            </span>
            {isSelf ? (
              <Badge variant="secondary" className="shrink-0">
                You
              </Badge>
            ) : null}
          </div>
        );
      },
    },
    {
      id: "email",
      header: "Email",
      cell: (user) => (
        <span className="block max-w-64 break-all text-muted-foreground">
          {user.email}
        </span>
      ),
    },
    {
      id: "role",
      header: "Role",
      cell: (user) => (
        <Badge variant={getRoleBadgeVariant(user.role)}>
          {getRoleLabel(user.role) ?? user.role}
        </Badge>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: (user) => (
        <Badge
          variant={user.status === "ACTIVE" ? "outline" : "destructive"}
          className={cn(
            user.status === "ACTIVE" &&
              "border-emerald-200 bg-emerald-50 text-emerald-800"
          )}
        >
          {getStatusLabel(user.status)}
        </Badge>
      ),
    },
    {
      id: "createdAt",
      header: "Registered",
      cell: (user) => (
        <span className="whitespace-nowrap text-muted-foreground">
          {formatRegistrationDate(user.createdAt)}
        </span>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      align: "right",
      className: "whitespace-nowrap",
      cell: (user) => {
        const isSelf = user.id === currentUserId;
        const actionsDisabled = !currentUserId || isSelf;

        if (isSelf) {
          return (
            <span className="text-xs font-medium text-muted-foreground">
              Your account
            </span>
          );
        }

        return (
          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => openMutationDialog(user, "role")}
              disabled={actionsDisabled}
              aria-label={`Change role for ${user.name || user.email}`}
              className="h-8 rounded-lg bg-white px-2.5 text-xs font-semibold"
            >
              <ShieldCheck aria-hidden="true" className="size-3.5" />
              Change role
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => openMutationDialog(user, "status")}
              disabled={actionsDisabled}
              aria-label={`Change status for ${user.name || user.email}`}
              className="h-8 rounded-lg bg-white px-2.5 text-xs font-semibold"
            >
              <UserCheck aria-hidden="true" className="size-3.5" />
              Change status
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">
          Administration
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          User management
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Search PatientCare accounts and manage user roles and access status.
        </p>
      </header>

      <section
        aria-label="Search and filter users"
        className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs sm:p-6"
      >
        <form
          onSubmit={handleSearchSubmit}
          role="search"
          aria-label="Search and filter users"
          noValidate
          className="grid gap-4 lg:grid-cols-12 lg:items-end"
        >
          <div className="space-y-1.5 lg:col-span-5">
            <label
              htmlFor={searchId}
              className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
            >
              Search by name or email
            </label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id={searchId}
                name="search"
                type="search"
                value={searchDraft}
                onChange={(event) => setSearchDraft(event.target.value)}
                placeholder="Name or email address"
                autoComplete="off"
                maxLength={100}
                className="h-10 rounded-xl border-border bg-white pl-9 pr-3 text-sm shadow-xs"
              />
            </div>
          </div>

          <div className="space-y-1.5 lg:col-span-2">
            <span
              id={roleFilterLabelId}
              className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
            >
              Role
            </span>
            <Select
              items={roleFilterItems}
              value={roleFilter}
              onValueChange={(value) => {
                if (typeof value === "string" && value) {
                  setRoleFilter(value as RoleFilter);
                  setPage(1);
                }
              }}
            >
              <SelectTrigger
                aria-labelledby={roleFilterLabelId}
                className="h-10! w-full rounded-xl border-border bg-white px-3 text-sm shadow-xs data-[size=default]:h-10!"
              >
                <SelectValue placeholder="All roles" />
              </SelectTrigger>
              <SelectContent align="start">
                {roleFilterItems.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5 lg:col-span-2">
            <span
              id={statusFilterLabelId}
              className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
            >
              Status
            </span>
            <Select
              items={statusFilterItems}
              value={statusFilter}
              onValueChange={(value) => {
                if (typeof value === "string" && value) {
                  setStatusFilter(value as StatusFilter);
                  setPage(1);
                }
              }}
            >
              <SelectTrigger
                aria-labelledby={statusFilterLabelId}
                className="h-10! w-full rounded-xl border-border bg-white px-3 text-sm shadow-xs data-[size=default]:h-10!"
              >
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent align="start">
                {statusFilterItems.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row lg:col-span-3 lg:justify-end">
            <Button
              type="submit"
              size="lg"
              className="h-10 rounded-xl px-4 text-sm font-semibold shadow-sm shadow-primary/20 hover:bg-primary/90"
            >
              <Search aria-hidden="true" className="size-4" />
              Search
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={resetFilters}
              disabled={!hasActiveFilters && searchDraft.length === 0}
              className="h-10 rounded-xl bg-white px-4 text-sm font-semibold"
            >
              <RotateCcw aria-hidden="true" className="size-4" />
              Reset
            </Button>
          </div>
        </form>
      </section>

      <section aria-label="Users list" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p
            role="status"
            aria-live="polite"
            className="text-sm text-muted-foreground"
          >
            {resultSummary}
            {usersQuery.isFetching && !usersQuery.isPending
              ? " Refreshing..."
              : ""}
          </p>
        </div>

        <AdminTable
          columns={columns}
          rows={users}
          getRowKey={(user) => user.id}
          caption="PatientCare users"
          ariaLabel="Users"
          isLoading={usersQuery.isPending}
          loadingLabel="Loading users..."
          loadingRows={6}
          isError={usersQuery.isError}
          errorTitle="Unable to load users"
          errorDescription={
            usersQuery.error?.message ||
            "We couldn't load the users list. Please try again."
          }
          onRetry={() => {
            void usersQuery.refetch();
          }}
          isRetrying={usersQuery.isFetching}
          emptyIcon={Users}
          emptyTitle={
            isOutOfRange
              ? "No users on this page"
              : hasActiveFilters
                ? "No users match your filters"
                : "No users found"
          }
          emptyDescription={
            isOutOfRange
              ? "The users list may have changed. Return to the first page to continue."
              : hasActiveFilters
                ? "Try a different name, email, role, or status, or reset the filters."
                : "Registered PatientCare accounts will appear here."
          }
          emptyAction={
            isOutOfRange ? (
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => setPage(1)}
                className="h-10 rounded-xl bg-white px-4 text-sm font-semibold"
              >
                Go to first page
              </Button>
            ) : hasActiveFilters ? (
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={resetFilters}
                className="h-10 rounded-xl bg-white px-4 text-sm font-semibold"
              >
                <RotateCcw aria-hidden="true" className="size-4" />
                Clear filters
              </Button>
            ) : undefined
          }
          pagination={
            pagination
              ? {
                  page: pagination.page,
                  totalPages: pagination.totalPages,
                  total: pagination.total,
                  onPageChange: setPage,
                  ariaLabel: "Users pagination",
                }
              : undefined
          }
        />
      </section>

      {dialogState ? (
        <AdminUserMutationDialog
          key={`${dialogState.action}-${dialogState.user.id}`}
          user={dialogState.user}
          action={dialogState.action}
          onClose={() => setDialogState(null)}
        />
      ) : null}
    </div>
  );
}
