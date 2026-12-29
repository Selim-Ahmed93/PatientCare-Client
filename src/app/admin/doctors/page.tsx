"use client";

import { useMemo, useState } from "react";
import { ClipboardList, Eye } from "lucide-react";

import { AdminDoctorActionDialog } from "@/components/admin/admin-doctor-action-dialog";
import { AdminDoctorDetailDialog } from "@/components/admin/admin-doctor-detail-dialog";
import { AdminTable, type AdminTableColumn } from "@/components/admin/admin-table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAdminDoctorDetail,
  usePendingAdminDoctors,
} from "@/hooks/use-admin";
import type {
  AdminDoctorAction,
  AdminPendingDoctorApplication,
  AdminPendingDoctorsQueryParams,
} from "@/types/admin";

const PENDING_DOCTORS_PAGE_SIZE = 10;

const APPLICATION_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
});

const APPLICATION_DATE_TIME_FORMATTER = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

type DoctorDialogState =
  | { mode: "details"; doctorId: string }
  | {
      mode: "action";
      doctorId: string;
      doctorName: string;
      action: AdminDoctorAction;
    };

function formatApplicationDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return APPLICATION_DATE_FORMATTER.format(date);
}

function formatApplicationDateTime(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return APPLICATION_DATE_TIME_FORMATTER.format(date);
}

function PendingDoctorIdentity({ doctorId }: { doctorId: string }) {
  const detailQuery = useAdminDoctorDetail(doctorId);

  if (detailQuery.isPending) {
    return (
      <span className="block space-y-1.5" aria-busy="true">
        <span className="sr-only">Loading doctor name and email...</span>
        <Skeleton aria-hidden="true" className="h-4 w-32" />
        <Skeleton aria-hidden="true" className="h-3 w-40" />
      </span>
    );
  }

  if (detailQuery.isError || !detailQuery.data) {
    return (
      <span className="block min-w-0">
        <span className="block text-sm font-semibold text-foreground">
          Doctor details unavailable
        </span>
        <span className="mt-0.5 block text-xs text-muted-foreground">
          Open details to retry loading.
        </span>
      </span>
    );
  }

  const name = detailQuery.data.user.name?.trim() || "Unnamed doctor";
  const email = detailQuery.data.user.email?.trim() || "Email unavailable";

  return (
    <span className="block min-w-0">
      <span
        className="block max-w-52 truncate font-semibold text-foreground"
        title={name}
      >
        {name}
      </span>
      <span
        className="mt-0.5 block max-w-52 truncate text-xs text-muted-foreground"
        title={email}
      >
        {email}
      </span>
    </span>
  );
}

function PendingDoctorDepartment({ doctorId }: { doctorId: string }) {
  const detailQuery = useAdminDoctorDetail(doctorId);

  if (detailQuery.isPending) {
    return (
      <span className="block" aria-busy="true">
        <span className="sr-only">Loading department...</span>
        <Skeleton aria-hidden="true" className="h-4 w-24" />
      </span>
    );
  }

  if (detailQuery.isError || !detailQuery.data) {
    return (
      <span className="text-xs text-muted-foreground">
        Details unavailable
      </span>
    );
  }

  const departmentName =
    detailQuery.data.department?.name?.trim() || "No department";

  return (
    <span
      className="block max-w-40 truncate text-foreground"
      title={departmentName}
    >
      {departmentName}
    </span>
  );
}

export default function AdminDoctorsPage() {
  const [page, setPage] = useState(1);
  const [dialogState, setDialogState] = useState<DoctorDialogState | null>(
    null
  );

  const queryParams = useMemo<AdminPendingDoctorsQueryParams>(
    () => ({ page, limit: PENDING_DOCTORS_PAGE_SIZE }),
    [page]
  );

  const pendingQuery = usePendingAdminDoctors(queryParams);

  const applications = pendingQuery.data?.applications ?? [];
  const pagination = pendingQuery.data?.pagination;
  const total = pagination?.total ?? 0;
  const currentPage = pagination?.page ?? page;
  const totalPages = pagination?.totalPages ?? 0;
  const hasLoadedData = Boolean(pendingQuery.data);
  const isOutOfRange =
    !pendingQuery.isPending &&
    !pendingQuery.isError &&
    hasLoadedData &&
    ((total > 0 && currentPage > totalPages) || (total === 0 && page > 1));

  let resultSummary = "Loading pending doctor applications...";

  if (pendingQuery.isError && !hasLoadedData) {
    resultSummary = "Pending doctor applications could not be loaded.";
  } else if (!pendingQuery.isPending) {
    if (isOutOfRange) {
      resultSummary = "No pending doctor applications on this page.";
    } else if (total === 0) {
      resultSummary = "No pending doctor applications.";
    } else {
      resultSummary = `Showing ${applications.length} of ${total} pending ${
        total === 1 ? "application" : "applications"
      }.`;
    }
  }

  const openDetails = (doctorId: string) => {
    setDialogState({ mode: "details", doctorId });
  };

  const columns: AdminTableColumn<AdminPendingDoctorApplication>[] = [
    {
      id: "doctor",
      header: "Doctor",
      isRowHeader: true,
      cell: (application) => (
        <PendingDoctorIdentity doctorId={application._id} />
      ),
    },
    {
      id: "specialization",
      header: "Specialization",
      cell: (application) => {
        const specialization =
          application.specialization?.trim() || "Not specified";
        const professionalTitle = application.professionalTitle?.trim();

        return (
          <span className="block min-w-0">
            <span
              className="block max-w-48 truncate font-medium text-foreground"
              title={specialization}
            >
              {specialization}
            </span>
            {professionalTitle ? (
              <span
                className="mt-0.5 block max-w-48 truncate text-xs text-muted-foreground"
                title={professionalTitle}
              >
                {professionalTitle}
              </span>
            ) : null}
          </span>
        );
      },
    },
    {
      id: "department",
      header: "Department",
      cell: (application) => (
        <PendingDoctorDepartment doctorId={application._id} />
      ),
    },
    {
      id: "appliedAt",
      header: "Application date",
      cell: (application) => {
        const submittedAt = application.createdAt;
        const formattedDate = formatApplicationDate(submittedAt);
        const formattedDateTime = formatApplicationDateTime(submittedAt);

        return (
          <span
            className="whitespace-nowrap text-muted-foreground"
            title={formattedDateTime === "—" ? undefined : formattedDateTime}
          >
            {formattedDate}
          </span>
        );
      },
    },
    {
      id: "actions",
      header: "Actions",
      align: "right",
      className: "whitespace-nowrap",
      cell: (application) => {
        const applicationLabel = `${
          application.specialization?.trim() || "doctor"
        } application from ${formatApplicationDate(application.createdAt)}`;

        return (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => openDetails(application._id)}
            aria-label={`View details for ${applicationLabel}`}
            className="h-8 rounded-lg bg-white px-2.5 text-xs font-semibold"
          >
            <Eye aria-hidden="true" className="size-3.5" />
            View details
          </Button>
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
          Doctor verification
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Review pending doctor applications, inspect verification details, and
          manage doctor verification status.
        </p>
      </header>

      <section
        aria-label="Pending doctor applications"
        aria-busy={pendingQuery.isFetching || undefined}
        className="space-y-3"
      >
        <p
          role="status"
          aria-live="polite"
          className="text-sm text-muted-foreground"
        >
          {resultSummary}
          {pendingQuery.isFetching && !pendingQuery.isPending
            ? " Refreshing..."
            : ""}
        </p>

        <AdminTable
          columns={columns}
          rows={applications}
          getRowKey={(application) => application._id}
          caption="Pending doctor applications"
          ariaLabel="Pending doctor applications"
          isLoading={pendingQuery.isPending}
          loadingLabel="Loading pending doctor applications..."
          loadingRows={5}
          isError={pendingQuery.isError}
          errorTitle="Unable to load pending doctor applications"
          errorDescription={
            pendingQuery.error?.message ||
            "We couldn't load pending doctor applications. Please try again."
          }
          onRetry={() => {
            void pendingQuery.refetch();
          }}
          isRetrying={pendingQuery.isFetching}
          emptyIcon={ClipboardList}
          emptyTitle={
            isOutOfRange
              ? "No applications on this page"
              : "No pending doctor applications"
          }
          emptyDescription={
            isOutOfRange
              ? "The pending list may have changed. Return to the first page to continue."
              : "New doctor verification requests will appear here when submitted."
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
            ) : undefined
          }
          pagination={
            pagination
              ? {
                  page: pagination.page,
                  totalPages: pagination.totalPages,
                  total: pagination.total,
                  onPageChange: setPage,
                  ariaLabel: "Pending doctor applications pagination",
                }
              : undefined
          }
        />
      </section>

      {dialogState?.mode === "details" ? (
        <AdminDoctorDetailDialog
          key={dialogState.doctorId}
          doctorId={dialogState.doctorId}
          onClose={() => setDialogState(null)}
          onRequestAction={(action, doctorName) => {
            setDialogState((current) =>
              current?.mode === "details"
                ? {
                    mode: "action",
                    doctorId: current.doctorId,
                    doctorName,
                    action,
                  }
                : current
            );
          }}
        />
      ) : null}

      {dialogState?.mode === "action" ? (
        <AdminDoctorActionDialog
          key={`${dialogState.action}-${dialogState.doctorId}`}
          doctorId={dialogState.doctorId}
          doctorName={dialogState.doctorName}
          action={dialogState.action}
          onClose={() => {
            setDialogState((current) =>
              current?.mode === "action"
                ? { mode: "details", doctorId: current.doctorId }
                : current
            );
          }}
          onSuccess={() => {
            setDialogState((current) =>
              current?.mode === "action"
                ? { mode: "details", doctorId: current.doctorId }
                : current
            );
          }}
        />
      ) : null}
    </div>
  );
}
