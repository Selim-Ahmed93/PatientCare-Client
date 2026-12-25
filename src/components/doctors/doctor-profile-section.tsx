"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { UseQueryResult } from "@tanstack/react-query";
import {
  ArrowLeft,
  BadgeCheck,
  BriefcaseMedical,
  Building2,
  GraduationCap,
  MapPin,
  ReceiptText,
  Star,
  Stethoscope,
  UserRoundX,
  Video,
} from "lucide-react";

import { DoctorProfileSkeleton } from "@/components/doctors/doctor-profile-skeleton";
import { ErrorState } from "@/components/shared/error-state";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { ApiError } from "@/lib/api-client";
import {
  formatConsultationMode,
  formatCurrency,
  formatExperience,
  formatLocation,
  formatRating,
  getInitials,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import type { DoctorDetail } from "@/types/doctor";

interface DoctorProfileSectionProps {
  query: UseQueryResult<DoctorDetail, Error>;
}

function ProfileAvatar({
  name,
  image,
}: {
  name: string;
  image: string | null;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const imageSrc = image?.trim();
  const canShowImage = Boolean(
    imageSrc && /^https?:\/\//i.test(imageSrc) && !imageFailed
  );

  return (
    <div
      aria-hidden="true"
      className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-primary/15 via-accent to-secondary text-2xl font-semibold text-primary ring-1 ring-primary/10 sm:size-24"
    >
      {canShowImage && imageSrc ? (
        <Image
          src={imageSrc}
          alt=""
          width={96}
          height={96}
          unoptimized
          className="size-full object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </div>
  );
}

export function DoctorUnavailableState({
  variant,
}: {
  variant: "not-found" | "invalid";
}) {
  const isInvalid = variant === "invalid";

  return (
    <section className="flex flex-col items-center justify-center rounded-3xl border border-border/70 bg-card px-6 py-14 text-center shadow-xs">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-accent text-primary ring-1 ring-primary/10">
        <UserRoundX aria-hidden="true" className="size-7" />
      </span>
      <h1 className="mt-5 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        {isInvalid
          ? "Invalid doctor profile link"
          : "Doctor not found or not available"}
      </h1>
      <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">
        {isInvalid
          ? "The doctor link you followed is not valid. Return to the doctors directory to choose an approved, active specialist."
          : "This doctor profile may not exist, or it may not be approved and active on PatientCare. Browse the directory to find available specialists."}
      </p>
      <Link
        href="/doctors"
        prefetch={false}
        className={cn(
          buttonVariants({ size: "lg" }),
          "mt-6 h-10 rounded-xl px-5 text-sm font-semibold"
        )}
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Browse doctors
      </Link>
    </section>
  );
}

function DoctorProfile({ doctor }: { doctor: DoctorDetail }) {
  const name = doctor.name?.trim() || "Doctor";
  const professionalTitle = doctor.professionalTitle?.trim();
  const specialization = doctor.specialization?.trim();
  const departmentName = doctor.department?.name?.trim();
  const clinicName =
    typeof doctor.clinicName === "string" ? doctor.clinicName.trim() : "";
  const qualifications = Array.isArray(doctor.qualifications)
    ? doctor.qualifications
        .filter(
          (item): item is string =>
            typeof item === "string" && item.trim().length > 0
        )
        .map((item) => item.trim())
    : [];
  const modes = Array.isArray(doctor.consultationModes)
    ? doctor.consultationModes
        .filter(
          (item): item is string =>
            typeof item === "string" && item.trim().length > 0
        )
        .map((item) => item.trim())
    : [];
  const location = formatLocation(doctor.location);
  const totalRatings = Number.isFinite(doctor.totalRatings)
    ? Math.max(0, doctor.totalRatings)
    : 0;
  const averageRating = Number.isFinite(doctor.averageRating)
    ? doctor.averageRating
    : 0;
  const hasRatings = totalRatings > 0;

  return (
    <section
      aria-labelledby="doctor-profile-heading"
      className="overflow-hidden rounded-3xl border border-border/70 bg-card shadow-xs"
    >
      <div className="relative border-b border-border/60 bg-gradient-to-br from-accent/75 via-card to-secondary/65 px-5 py-6 sm:px-8 sm:py-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full bg-primary/10 blur-3xl"
        />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 flex-col gap-5 sm:flex-row sm:items-start">
            <ProfileAvatar name={name} image={doctor.image ?? null} />

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1
                  id="doctor-profile-heading"
                  className="font-heading text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-3xl"
                >
                  {name}
                </h1>
                {doctor.isVerified ? (
                  <Badge
                    variant="secondary"
                    className="shrink-0 border border-primary/15 bg-accent px-2 text-[11px] font-semibold text-accent-foreground"
                  >
                    <BadgeCheck aria-hidden="true" />
                    Verified
                  </Badge>
                ) : null}
              </div>

              {professionalTitle ? (
                <p className="mt-1.5 text-sm font-medium text-foreground/85 sm:text-base">
                  {professionalTitle}
                </p>
              ) : null}
              {specialization ? (
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Specializing in {specialization}
                </p>
              ) : null}

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {departmentName ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-white/80 px-3 py-1 text-xs font-semibold text-primary">
                    <Stethoscope
                      aria-hidden="true"
                      className="size-3.5"
                    />
                    {departmentName}
                  </span>
                ) : null}
                {location ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-white/70 px-3 py-1 text-xs font-medium text-muted-foreground">
                    <MapPin
                      aria-hidden="true"
                      className="size-3.5"
                    />
                    {location}
                  </span>
                ) : null}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                {hasRatings ? (
                  <p
                    className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-900"
                    aria-label={`Rated ${formatRating(averageRating)} out of 5 from ${totalRatings} ${totalRatings === 1 ? "rating" : "ratings"}`}
                  >
                    <Star
                      aria-hidden="true"
                      className="size-4 fill-amber-400 text-amber-400"
                    />
                    {formatRating(averageRating)}
                    <span className="text-xs font-normal text-amber-800/80">
                      · {totalRatings}{" "}
                      {totalRatings === 1 ? "rating" : "ratings"}
                    </span>
                  </p>
                ) : (
                  <p className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-white/80 px-3 py-1 text-xs font-medium text-muted-foreground">
                    <Star aria-hidden="true" className="size-3.5" />
                    No ratings yet
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="w-full shrink-0 rounded-2xl border border-border/70 bg-white/90 p-4 shadow-xs sm:w-auto sm:min-w-[230px]">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              <ReceiptText aria-hidden="true" className="size-3.5" />
              Base consultation fee
            </p>
            <p className="mt-2 font-heading text-2xl font-bold text-foreground">
              {formatCurrency(doctor.consultationFee)}
            </p>
            <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
              Individual slot fees may differ from this base fee.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-5 p-5 sm:p-8 lg:grid-cols-2">
        <div className="rounded-2xl border border-border/70 bg-background/60 p-5">
          <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-foreground">
            <GraduationCap
              aria-hidden="true"
              className="size-4 text-primary"
            />
            Professional background
          </h2>

          <dl className="mt-4 space-y-4 text-sm">
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Department
              </dt>
              <dd className="mt-1 font-medium text-foreground">
                {departmentName || "Not listed"}
              </dd>
            </div>

            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Experience
              </dt>
              <dd className="mt-1 flex items-center gap-2 font-medium text-foreground">
                <BriefcaseMedical
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground"
                />
                {formatExperience(doctor.experienceYears)}
              </dd>
            </div>

            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Qualifications
              </dt>
              {qualifications.length > 0 ? (
                <dd className="mt-2">
                  <ul className="flex flex-wrap gap-2">
                    {qualifications.map((qualification) => (
                      <li
                        key={qualification}
                        className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-border/80 bg-white px-2.5 py-1 text-xs font-medium text-foreground/90"
                      >
                        <GraduationCap
                          aria-hidden="true"
                          className="size-3.5 shrink-0 text-primary"
                        />
                        <span className="break-words">
                          {qualification}
                        </span>
                      </li>
                    ))}
                  </ul>
                </dd>
              ) : (
                <dd className="mt-1 text-muted-foreground">
                  No qualifications listed yet.
                </dd>
              )}
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-border/70 bg-background/60 p-5">
          <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-foreground">
            <Building2
              aria-hidden="true"
              className="size-4 text-primary"
            />
            Clinic &amp; consultation
          </h2>

          <dl className="mt-4 space-y-4 text-sm">
            {clinicName ? (
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Clinic
                </dt>
                <dd className="mt-1 flex items-start gap-2 font-medium text-foreground">
                  <Building2
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                  />
                  <span>{clinicName}</span>
                </dd>
              </div>
            ) : null}

            {location ? (
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Location
                </dt>
                <dd className="mt-1 flex items-start gap-2 font-medium text-foreground">
                  <MapPin
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                  />
                  <span>{location}</span>
                </dd>
              </div>
            ) : null}

            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Consultation modes
              </dt>
              {modes.length > 0 ? (
                <dd className="mt-2">
                  <ul className="flex flex-wrap gap-2">
                    {modes.map((mode) => {
                      const ModeIcon =
                        mode.toUpperCase() === "IN_PERSON"
                          ? MapPin
                          : Video;

                      return (
                        <li key={mode}>
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-white px-2.5 py-1 text-xs font-medium text-foreground/90">
                            <ModeIcon
                              aria-hidden="true"
                              className="size-3.5 text-primary"
                            />
                            {formatConsultationMode(mode)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </dd>
              ) : (
                <dd className="mt-1 text-muted-foreground">
                  Consultation modes not listed yet.
                </dd>
              )}
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}

export function DoctorProfileSection({
  query,
}: DoctorProfileSectionProps) {
  const {
    data: doctor,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = query;

  if (isPending) {
    return (
      <div role="status" aria-live="polite" aria-busy="true">
        <span className="sr-only">Loading doctor profile...</span>
        <DoctorProfileSkeleton />
      </div>
    );
  }

  if (isError || !doctor) {
    if (error instanceof ApiError && error.status === 404) {
      return <DoctorUnavailableState variant="not-found" />;
    }

    if (error instanceof ApiError && error.status === 400) {
      return <DoctorUnavailableState variant="invalid" />;
    }

    return (
      <ErrorState
        title="We couldn't load this doctor's profile"
        description={error?.message}
        onRetry={() => {
          void refetch();
        }}
        isRetrying={isFetching}
      />
    );
  }

  return <DoctorProfile doctor={doctor} />;
}
