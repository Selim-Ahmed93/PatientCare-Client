"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import {
  Ban,
  CheckCircle2,
  ExternalLink,
  FileText,
  LoaderCircle,
  RotateCcw,
  Stethoscope,
  X,
  XCircle,
} from "lucide-react";

import { ErrorState } from "@/components/shared/error-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminDoctorDetail } from "@/hooks/use-admin";
import {
  formatConsultationMode,
  formatCurrency,
  formatExperience,
  formatLocation,
  getInitials,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import type {
  AdminAccountStatus,
  AdminDoctorAction,
  AdminDoctorVerificationStatus,
} from "@/types/admin";

interface AdminDoctorDetailDialogProps {
  doctorId: string;
  onClose: () => void;
  onRequestAction: (action: AdminDoctorAction, doctorName: string) => void;
}

const DATE_TIME_FORMATTER = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

function formatDateTime(value: string | null | undefined): string {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return DATE_TIME_FORMATTER.format(date);
}

function formatDocumentType(value: string): string {
  const words = value
    .trim()
    .toLowerCase()
    .split(/[_\s-]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1));

  return words.length > 0 ? words.join(" ") : "Document";
}

function isSafeExternalUrl(value: string | undefined | null): value is string {
  if (!value) {
    return false;
  }

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function getVerificationStatusLabel(
  status: AdminDoctorVerificationStatus
): string {
  switch (status) {
    case "PENDING":
      return "Pending verification";
    case "APPROVED":
      return "Approved";
    case "REJECTED":
      return "Rejected";
    default:
      return status;
  }
}

function getVerificationBadgeClass(
  status: AdminDoctorVerificationStatus
): string {
  switch (status) {
    case "APPROVED":
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case "REJECTED":
      return "border-destructive/20 bg-destructive/10 text-destructive";
    default:
      return "border-amber-200 bg-amber-50 text-amber-800";
  }
}

function getAccountStatusLabel(status: AdminAccountStatus): string {
  return status === "ACTIVE" ? "Active account" : "Suspended account";
}

function DetailItem({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-1 break-words text-sm text-foreground">{children}</dd>
    </div>
  );
}

function DoctorDetailsSkeleton() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Loading doctor details...</span>
      <div aria-hidden="true" className="space-y-5">
        <div className="rounded-2xl border border-border/70 bg-muted/20 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <Skeleton className="size-14 shrink-0 rounded-2xl" />
            <div className="w-full space-y-2">
              <Skeleton className="h-5 w-48 max-w-full" />
              <Skeleton className="h-4 w-56 max-w-full" />
              <div className="flex gap-2 pt-1">
                <Skeleton className="h-5 w-32 rounded-full" />
                <Skeleton className="h-5 w-28 rounded-full" />
              </div>
            </div>
          </div>
        </div>
        <div className="space-y-3">
          <Skeleton className="h-4 w-40" />
          <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="space-y-1.5">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-4 w-36 max-w-full" />
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          <Skeleton className="h-4 w-44" />
          <Skeleton className="h-16 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function AdminDoctorDetailDialog({
  doctorId,
  onClose,
  onRequestAction,
}: AdminDoctorDetailDialogProps) {
  const idPrefix = useId();
  const titleId = `${idPrefix}-title`;
  const descriptionId = `${idPrefix}-description`;

  const dialogRef = useRef<HTMLDivElement>(null);
  const detailQuery = useAdminDoctorDetail(doctorId);

  useEffect(() => {
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    dialogRef.current?.focus();

    return () => {
      previousFocus?.focus();
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], textarea:not([disabled]), input:not([disabled])'
          )
        ).filter((element) => element.offsetParent !== null);

        if (focusable.length === 0) {
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (
          event.shiftKey &&
          (document.activeElement === first ||
            document.activeElement === dialogRef.current)
        ) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const data = detailQuery.data;
  const profile = data?.profile;
  const user = data?.user;
  const displayName =
    user?.name?.trim() || user?.email?.trim() || "Unnamed doctor";
  const canApprove =
    profile?.verificationStatus === "PENDING" &&
    profile.accountStatus === "ACTIVE";
  const canReject = profile?.verificationStatus === "PENDING";
  const canSuspend =
    profile?.verificationStatus === "APPROVED" &&
    profile.accountStatus === "ACTIVE";
  const canReactivate =
    profile?.verificationStatus === "APPROVED" &&
    profile.accountStatus === "SUSPENDED";
  const hasActions = canApprove || canReject || canSuspend || canReactivate;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/50 p-4 backdrop-blur-sm sm:items-center"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        className="max-h-[calc(100dvh-2rem)] w-full max-w-3xl overflow-y-auto rounded-2xl border border-border/70 bg-card p-5 shadow-xl outline-none sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary ring-1 ring-primary/10"
            >
              <Stethoscope className="size-5" />
            </span>
            <div className="min-w-0">
              <h2
                id={titleId}
                className="font-heading text-lg font-semibold text-foreground"
              >
                Doctor application details
              </h2>
              <p
                id={descriptionId}
                className="mt-1 text-sm leading-6 text-muted-foreground"
              >
                Review verification information and manage this doctor&apos;s
                status.
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onClose}
            aria-label="Close doctor details"
            className="shrink-0 rounded-lg"
          >
            <X aria-hidden="true" className="size-4" />
          </Button>
        </div>

        <div className="mt-5">
          {detailQuery.isPending ? (
            <DoctorDetailsSkeleton />
          ) : detailQuery.isError || !data || !profile || !user ? (
            <ErrorState
              title="Unable to load doctor details"
              description={
                detailQuery.error?.message ||
                "We couldn't load this doctor's verification details. Please try again."
              }
              onRetry={() => {
                void detailQuery.refetch();
              }}
              isRetrying={detailQuery.isFetching}
              className="rounded-2xl"
            />
          ) : (
            <div className="space-y-5" aria-busy={detailQuery.isFetching || undefined}>
              {detailQuery.isFetching ? (
                <p
                  role="status"
                  aria-live="polite"
                  className="flex items-center gap-1.5 text-xs text-muted-foreground"
                >
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-3.5 animate-spin"
                  />
                  Refreshing details...
                </p>
              ) : null}

              <div className="rounded-2xl border border-border/70 bg-muted/20 p-4 sm:p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/15 via-accent to-secondary text-lg font-semibold text-primary ring-1 ring-primary/10"
                    >
                      {getInitials(displayName)}
                    </span>
                    <div className="min-w-0">
                      <p className="break-words font-heading text-lg font-semibold text-foreground">
                        {displayName}
                      </p>
                      <p className="mt-0.5 break-all text-sm text-muted-foreground">
                        {user.email || "Email unavailable"}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 sm:justify-end">
                    <Badge
                      variant="outline"
                      className={cn(
                        getVerificationBadgeClass(profile.verificationStatus)
                      )}
                    >
                      {getVerificationStatusLabel(profile.verificationStatus)}
                    </Badge>
                    <Badge
                      variant={
                        profile.accountStatus === "ACTIVE"
                          ? "outline"
                          : "destructive"
                      }
                      className={cn(
                        profile.accountStatus === "ACTIVE" &&
                          "border-emerald-200 bg-emerald-50 text-emerald-800"
                      )}
                    >
                      {getAccountStatusLabel(profile.accountStatus)}
                    </Badge>
                  </div>
                </div>
              </div>

              <section aria-labelledby={`${idPrefix}-professional-heading`}>
                <h3
                  id={`${idPrefix}-professional-heading`}
                  className="font-heading text-sm font-semibold text-foreground"
                >
                  Professional information
                </h3>
                <dl className="mt-3 grid gap-4 rounded-2xl border border-border/70 bg-card p-4 sm:grid-cols-2 sm:p-5">
                  <DetailItem label="Professional title">
                    {profile.professionalTitle?.trim() || "Not provided"}
                  </DetailItem>
                  <DetailItem label="Specialization">
                    {profile.specialization?.trim() || "Not specified"}
                  </DetailItem>
                  <DetailItem label="Department">
                    {data.department?.name?.trim() || "No department"}
                  </DetailItem>
                  <DetailItem label="Experience">
                    {formatExperience(profile.experienceYears)}
                  </DetailItem>
                  <DetailItem label="Consultation fee">
                    {formatCurrency(profile.consultationFee)}
                  </DetailItem>
                  <DetailItem label="License number">
                    {profile.licenseNumber?.trim() || "Not provided"}
                  </DetailItem>
                  <DetailItem label="Clinic">
                    {profile.clinicName?.trim() || "Not provided"}
                  </DetailItem>
                  <DetailItem label="Location">
                    {formatLocation(profile.location) || "Not provided"}
                  </DetailItem>
                  <DetailItem label="Consultation modes">
                    {Array.isArray(profile.consultationModes) &&
                    profile.consultationModes.length > 0
                      ? profile.consultationModes
                          .map((mode) => formatConsultationMode(mode))
                          .join(", ")
                      : "None listed"}
                  </DetailItem>
                  <DetailItem label="Qualifications">
                    {Array.isArray(profile.qualifications) &&
                    profile.qualifications.length > 0
                      ? profile.qualifications.join(", ")
                      : "Not listed"}
                  </DetailItem>
                </dl>
              </section>

              <section aria-labelledby={`${idPrefix}-application-heading`}>
                <h3
                  id={`${idPrefix}-application-heading`}
                  className="font-heading text-sm font-semibold text-foreground"
                >
                  Application details
                </h3>
                <dl className="mt-3 grid gap-4 rounded-2xl border border-border/70 bg-card p-4 sm:grid-cols-2 sm:p-5">
                  <DetailItem label="Application date">
                    {formatDateTime(profile.createdAt)}
                  </DetailItem>
                  <DetailItem label="Last updated">
                    {formatDateTime(profile.updatedAt)}
                  </DetailItem>
                  <DetailItem label="Reviewed at">
                    {profile.reviewedAt
                      ? formatDateTime(profile.reviewedAt)
                      : "Not reviewed yet"}
                  </DetailItem>
                  <DetailItem label="Verification documents">
                    {profile.verificationDocuments?.length
                      ? `${profile.verificationDocuments.length} ${
                          profile.verificationDocuments.length === 1
                            ? "document"
                            : "documents"
                        } submitted`
                      : "No documents submitted"}
                  </DetailItem>
                  {profile.rejectionReason?.trim() ? (
                    <DetailItem
                      label="Rejection reason"
                      className="sm:col-span-2"
                    >
                      <span className="block rounded-xl border border-destructive/20 bg-destructive/5 px-3.5 py-2.5 leading-6 text-destructive">
                        {profile.rejectionReason}
                      </span>
                    </DetailItem>
                  ) : null}
                  {profile.suspensionReason?.trim() ? (
                    <DetailItem
                      label="Suspension reason"
                      className="sm:col-span-2"
                    >
                      <span className="block rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 leading-6 text-amber-900">
                        {profile.suspensionReason}
                      </span>
                    </DetailItem>
                  ) : null}
                  {profile.suspendedAt ? (
                    <DetailItem label="Suspended at">
                      {formatDateTime(profile.suspendedAt)}
                    </DetailItem>
                  ) : null}
                  {profile.reactivatedAt ? (
                    <DetailItem label="Reactivated at">
                      {formatDateTime(profile.reactivatedAt)}
                    </DetailItem>
                  ) : null}
                </dl>
              </section>

              <section aria-labelledby={`${idPrefix}-documents-heading`}>
                <h3
                  id={`${idPrefix}-documents-heading`}
                  className="font-heading text-sm font-semibold text-foreground"
                >
                  Verification documents
                </h3>
                <div className="mt-3 rounded-2xl border border-border/70 bg-card p-4 sm:p-5">
                  {Array.isArray(profile.verificationDocuments) &&
                  profile.verificationDocuments.length > 0 ? (
                    <ul className="space-y-2.5">
                      {profile.verificationDocuments.map((document, index) => {
                        const documentLabel = formatDocumentType(
                          document.documentType
                        );
                        const canOpenDocument = isSafeExternalUrl(
                          document.viewUrl
                        );

                        return (
                          <li
                            key={`${document.documentType}-${document.uploadedAt}-${index}`}
                            className="flex flex-col gap-3 rounded-xl border border-border/70 bg-muted/20 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="flex min-w-0 items-start gap-2.5">
                              <FileText
                                aria-hidden="true"
                                className="mt-0.5 size-4 shrink-0 text-primary"
                              />
                              <div className="min-w-0">
                                <p className="break-words text-sm font-semibold text-foreground">
                                  {documentLabel}
                                </p>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                  Uploaded {formatDateTime(document.uploadedAt)}
                                </p>
                              </div>
                            </div>
                            {canOpenDocument ? (
                              <a
                                href={document.viewUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`View ${documentLabel} document (opens in a new tab)`}
                                className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 self-start rounded-lg border border-border bg-white px-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:self-auto"
                              >
                                View document
                                <ExternalLink
                                  aria-hidden="true"
                                  className="size-3.5"
                                />
                              </a>
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                Document link unavailable
                              </span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      No verification documents were submitted with this
                      application.
                    </p>
                  )}
                </div>
              </section>

              <div className="flex flex-col-reverse gap-3 border-t border-border/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs leading-5 text-muted-foreground">
                  {hasActions
                    ? "Doctor actions require confirmation and are recorded in the admin audit log."
                    : "No actions are available for this application status."}
                </p>
                {hasActions ? (
                  <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    {canReject ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="lg"
                        onClick={() => onRequestAction("REJECT", displayName)}
                        disabled={detailQuery.isFetching}
                        className="h-10 rounded-xl border-destructive/30 bg-white px-4 text-sm font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive"
                      >
                        <XCircle aria-hidden="true" className="size-4" />
                        Reject application
                      </Button>
                    ) : null}
                    {canApprove ? (
                      <Button
                        type="button"
                        size="lg"
                        onClick={() => onRequestAction("APPROVE", displayName)}
                        disabled={detailQuery.isFetching}
                        className="h-10 rounded-xl px-4 text-sm font-semibold shadow-sm shadow-primary/20 hover:bg-primary/90"
                      >
                        <CheckCircle2 aria-hidden="true" className="size-4" />
                        Approve application
                      </Button>
                    ) : null}
                    {canSuspend ? (
                      <Button
                        type="button"
                        variant="destructive"
                        size="lg"
                        onClick={() => onRequestAction("SUSPEND", displayName)}
                        disabled={detailQuery.isFetching}
                        className="h-10 rounded-xl border border-destructive/20 px-4 text-sm font-semibold"
                      >
                        <Ban aria-hidden="true" className="size-4" />
                        Suspend account
                      </Button>
                    ) : null}
                    {canReactivate ? (
                      <Button
                        type="button"
                        size="lg"
                        onClick={() =>
                          onRequestAction("REACTIVATE", displayName)
                        }
                        disabled={detailQuery.isFetching}
                        className="h-10 rounded-xl px-4 text-sm font-semibold shadow-sm shadow-primary/20 hover:bg-primary/90"
                      >
                        <RotateCcw aria-hidden="true" className="size-4" />
                        Reactivate account
                      </Button>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
