"use client";

import { useState } from "react";
import {
  Building2,
  Info,
  Pencil,
  Plus,
  Power,
  PowerOff,
} from "lucide-react";

import { AdminDepartmentFormDialog } from "@/components/admin/admin-department-form-dialog";
import {
  AdminDepartmentStatusDialog,
  type DepartmentStatusAction,
} from "@/components/admin/admin-department-status-dialog";
import { AdminTable, type AdminTableColumn } from "@/components/admin/admin-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDepartments } from "@/hooks/use-departments";
import { DepartmentIcon } from "@/lib/department-icons";
import { cn } from "@/lib/utils";
import type { Department } from "@/types/department";

type DepartmentDialogState =
  | { mode: "create" }
  | { mode: "edit"; department: Department }
  | {
      mode: "status";
      department: Department;
      action: DepartmentStatusAction;
    };

function getDepartmentName(department: Department): string {
  return department.name?.trim() || "Unnamed department";
}

export default function AdminDepartmentsPage() {
  const [dialogState, setDialogState] = useState<DepartmentDialogState | null>(
    null
  );
  const [recentlyDeactivated, setRecentlyDeactivated] = useState<
    Department[]
  >([]);

  const departmentsQuery = useDepartments();

  const departments = departmentsQuery.data ?? [];
  const hasLoadedData = Boolean(departmentsQuery.data);

  let resultSummary = "Loading departments...";

  if (departmentsQuery.isError && !hasLoadedData) {
    resultSummary = "Departments could not be loaded.";
  } else if (!departmentsQuery.isPending) {
    resultSummary = `Showing ${departments.length} active ${
      departments.length === 1 ? "department" : "departments"
    }.`;
  }

  const openCreateDialog = () => {
    setDialogState({ mode: "create" });
  };

  const openEditDialog = (department: Department) => {
    setDialogState({ mode: "edit", department });
  };

  const openStatusDialog = (
    department: Department,
    action: DepartmentStatusAction
  ) => {
    setDialogState({ mode: "status", department, action });
  };

  const handleStatusSuccess = (
    department: Department,
    action: DepartmentStatusAction
  ) => {
    if (action === "deactivate") {
      setRecentlyDeactivated((current) => [
        department,
        ...current.filter((item) => item._id !== department._id),
      ]);
    } else {
      setRecentlyDeactivated((current) =>
        current.filter((item) => item._id !== department._id)
      );
    }

    setDialogState(null);
  };

  const columns: AdminTableColumn<Department>[] = [
    {
      id: "name",
      header: "Department",
      isRowHeader: true,
      cell: (department) => {
        const name = getDepartmentName(department);

        return (
          <span className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent text-primary ring-1 ring-primary/10"
            >
              <DepartmentIcon icon={department.icon} className="size-4" />
            </span>
            <span
              className="block max-w-48 truncate font-semibold text-foreground"
              title={name}
            >
              {name}
            </span>
          </span>
        );
      },
    },
    {
      id: "slug",
      header: "Slug",
      className: "whitespace-nowrap",
      cell: (department) => (
        <code className="rounded-md bg-muted/60 px-1.5 py-0.5 text-xs text-muted-foreground">
          {department.slug?.trim() || "—"}
        </code>
      ),
    },
    {
      id: "description",
      header: "Description",
      cell: (department) => {
        const description = department.description?.trim();

        return (
          <span
            className={cn(
              "line-clamp-2 max-w-80 text-sm leading-5",
              description ? "text-muted-foreground" : "italic text-muted-foreground"
            )}
            title={description || undefined}
          >
            {description || "No description provided."}
          </span>
        );
      },
    },
    {
      id: "icon",
      header: "Icon key",
      className: "whitespace-nowrap",
      cell: (department) => (
        <code className="rounded-md bg-muted/60 px-1.5 py-0.5 text-xs text-muted-foreground">
          {department.icon?.trim() || "default"}
        </code>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: (department) => (
        <Badge
          variant="outline"
          className={cn(
            department.isActive
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-destructive/20 bg-destructive/10 text-destructive"
          )}
        >
          {department.isActive ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      align: "right",
      className: "whitespace-nowrap",
      cell: (department) => {
        const name = getDepartmentName(department);

        return (
          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => openEditDialog(department)}
              aria-label={`Edit ${name}`}
              className="h-8 rounded-lg bg-white px-2.5 text-xs font-semibold"
            >
              <Pencil aria-hidden="true" className="size-3.5" />
              Edit
            </Button>
            {department.isActive ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => openStatusDialog(department, "deactivate")}
                aria-label={`Deactivate ${name}`}
                className="h-8 rounded-lg border-destructive/30 bg-white px-2.5 text-xs font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <PowerOff aria-hidden="true" className="size-3.5" />
                Deactivate
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => openStatusDialog(department, "activate")}
                aria-label={`Activate ${name}`}
                className="h-8 rounded-lg bg-white px-2.5 text-xs font-semibold"
              >
                <Power aria-hidden="true" className="size-3.5" />
                Activate
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <header>
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">
            Administration
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Department management
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Create and manage the active care departments displayed across
            PatientCare.
          </p>
        </header>
        <Button
          type="button"
          size="lg"
          onClick={openCreateDialog}
          className="h-10 shrink-0 rounded-xl px-4 text-sm font-semibold shadow-sm shadow-primary/20 hover:bg-primary/90"
        >
          <Plus aria-hidden="true" className="size-4" />
          New department
        </Button>
      </div>

      <div
        role="note"
        className="flex items-start gap-2.5 rounded-2xl border border-primary/15 bg-accent/50 px-4 py-3.5 text-sm leading-6 text-foreground"
      >
        <Info
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-primary"
        />
        <p>
          Only active departments are listed. The public department endpoint
          does not return inactive departments, so deactivating a department
          removes it from this view.
        </p>
      </div>

      <section aria-label="Active departments" className="space-y-3">
        <p
          role="status"
          aria-live="polite"
          className="text-sm text-muted-foreground"
        >
          {resultSummary}
          {departmentsQuery.isFetching && !departmentsQuery.isPending
            ? " Refreshing..."
            : ""}
        </p>

        <AdminTable
          columns={columns}
          rows={departments}
          getRowKey={(department) => department._id}
          caption="Active PatientCare departments"
          ariaLabel="Active departments"
          isLoading={departmentsQuery.isPending}
          loadingLabel="Loading departments..."
          loadingRows={5}
          isError={departmentsQuery.isError}
          errorTitle="Unable to load departments"
          errorDescription={
            departmentsQuery.error?.message ||
            "We couldn't load departments. Please try again."
          }
          onRetry={() => {
            void departmentsQuery.refetch();
          }}
          isRetrying={departmentsQuery.isFetching}
          emptyIcon={Building2}
          emptyTitle="No active departments"
          emptyDescription="Create a department to make it available in the PatientCare catalog."
          emptyAction={
            <Button
              type="button"
              size="lg"
              onClick={openCreateDialog}
              className="h-10 rounded-xl px-4 text-sm font-semibold shadow-sm shadow-primary/20 hover:bg-primary/90"
            >
              <Plus aria-hidden="true" className="size-4" />
              Create department
            </Button>
          }
        />
      </section>

      {recentlyDeactivated.length > 0 ? (
        <section
          aria-labelledby="recently-deactivated-heading"
          className="space-y-3"
        >
          <div>
            <h2
              id="recently-deactivated-heading"
              className="font-heading text-lg font-semibold text-foreground"
            >
              Recently deactivated in this session
            </h2>
            <p className="mt-1 max-w-3xl text-sm leading-6 text-muted-foreground">
              Inactive departments cannot be listed by the Backend. These
              records are kept only in this browser tab so they can be
              activated again without reloading.
            </p>
          </div>

          <ul className="grid gap-3 sm:grid-cols-2">
            {recentlyDeactivated.map((department) => {
              const name = getDepartmentName(department);

              return (
                <li
                  key={department._id}
                  className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted/50 text-muted-foreground ring-1 ring-border/70"
                    >
                      <DepartmentIcon
                        icon={department.icon}
                        className="size-4"
                      />
                    </span>
                    <div className="min-w-0">
                      <p
                        className="truncate font-semibold text-foreground"
                        title={name}
                      >
                        {name}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {department.slug?.trim() || "No slug"} · Inactive
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => openStatusDialog(department, "activate")}
                    aria-label={`Activate ${name}`}
                    className="h-8 shrink-0 self-start rounded-lg bg-white px-2.5 text-xs font-semibold sm:self-auto"
                  >
                    <Power aria-hidden="true" className="size-3.5" />
                    Activate
                  </Button>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {dialogState?.mode === "create" ? (
        <AdminDepartmentFormDialog
          key="create-department"
          mode="create"
          onClose={() => setDialogState(null)}
        />
      ) : null}

      {dialogState?.mode === "edit" ? (
        <AdminDepartmentFormDialog
          key={`edit-${dialogState.department._id}`}
          mode="edit"
          department={dialogState.department}
          onClose={() => setDialogState(null)}
        />
      ) : null}

      {dialogState?.mode === "status" ? (
        <AdminDepartmentStatusDialog
          key={`${dialogState.action}-${dialogState.department._id}`}
          department={dialogState.department}
          action={dialogState.action}
          onClose={() => setDialogState(null)}
          onSuccess={handleStatusSuccess}
        />
      ) : null}
    </div>
  );
}
