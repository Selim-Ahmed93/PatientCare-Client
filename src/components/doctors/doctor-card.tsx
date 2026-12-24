"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  BriefcaseMedical,
  Building2,
  GraduationCap,
  MapPin,
  Star,
  Stethoscope,
  Video,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  formatConsultationMode,
  formatCurrency,
  formatExperience,
  formatLocation,
  formatRating,
  getInitials,
} from "@/lib/format";
import type { Doctor } from "@/types/doctor";

function DoctorAvatar({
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
      className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-primary/15 via-accent to-secondary text-base font-semibold text-primary ring-1 ring-primary/10"
    >
      {canShowImage && imageSrc ? (
        <Image
          src={imageSrc}
          alt=""
          width={56}
          height={56}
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

export function DoctorCard({
  doctor,
  showProfileLink = true,
}: {
  doctor: Doctor;
  showProfileLink?: boolean;
}) {
  const name = doctor.name?.trim() || "Doctor";
  const specialization = doctor.specialization?.trim();
  const professionalTitle = doctor.professionalTitle?.trim();
  const qualifications = Array.isArray(doctor.qualifications)
    ? doctor.qualifications.filter(
        (item) => typeof item === "string" && item.trim()
      )
    : [];
  const modes = Array.isArray(doctor.consultationModes)
    ? doctor.consultationModes.filter(
        (item) => typeof item === "string" && item.trim()
      )
    : [];
  const location = formatLocation(doctor.location);
  const totalRatings = Number.isFinite(doctor.totalRatings)
    ? doctor.totalRatings
    : 0;
  const hasRatings = totalRatings > 0;
  const subtitle =
    [professionalTitle, specialization].filter(Boolean).join(" · ") ||
    doctor.department?.name ||
    "Healthcare specialist";
  const profileHref = `/doctors/${encodeURIComponent(doctor.userId)}`;

  return (
    <article className="flex h-full flex-col rounded-2xl border border-border/80 bg-card p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 motion-reduce:hover:translate-y-0">
      <div className="flex items-start gap-3.5">
        <DoctorAvatar name={name} image={doctor.image} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3
              className="truncate font-heading text-base font-semibold text-foreground"
              title={name}
            >
              {name}
            </h3>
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
          <p className="mt-1 line-clamp-2 text-sm leading-5 text-muted-foreground">
            {subtitle}
          </p>
          {doctor.department?.name ? (
            <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
              <Stethoscope aria-hidden="true" className="size-3.5" />
              {doctor.department.name}
            </p>
          ) : null}
        </div>
      </div>

      <dl className="mt-5 space-y-2.5 text-sm">
        {qualifications.length > 0 ? (
          <div className="flex items-start gap-2.5">
            <GraduationCap
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-muted-foreground"
            />
            <div className="min-w-0">
              <dt className="sr-only">Qualifications</dt>
              <dd
                className="line-clamp-1 text-foreground/90"
                title={qualifications.join(", ")}
              >
                {qualifications.join(", ")}
              </dd>
            </div>
          </div>
        ) : null}

        <div className="flex items-start gap-2.5">
          <BriefcaseMedical
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-muted-foreground"
          />
          <div>
            <dt className="sr-only">Experience</dt>
            <dd className="text-foreground/90">
              {formatExperience(doctor.experienceYears)}
            </dd>
          </div>
        </div>

        {doctor.clinicName?.trim() ? (
          <div className="flex items-start gap-2.5">
            <Building2
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-muted-foreground"
            />
            <div className="min-w-0">
              <dt className="sr-only">Clinic</dt>
              <dd
                className="line-clamp-1 text-foreground/90"
                title={doctor.clinicName.trim()}
              >
                {doctor.clinicName.trim()}
              </dd>
            </div>
          </div>
        ) : null}

        {location ? (
          <div className="flex items-start gap-2.5">
            <MapPin
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-muted-foreground"
            />
            <div className="min-w-0">
              <dt className="sr-only">Location</dt>
              <dd
                className="line-clamp-1 text-foreground/90"
                title={location}
              >
                {location}
              </dd>
            </div>
          </div>
        ) : null}
      </dl>

      {modes.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {modes.map((mode) => {
            const ModeIcon =
              mode.trim().toUpperCase() === "IN_PERSON" ? MapPin : Video;

            return (
              <Badge
                key={mode}
                variant="outline"
                className="rounded-full border-border bg-background px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground"
              >
                <ModeIcon aria-hidden="true" className="size-3" />
                {formatConsultationMode(mode)}
              </Badge>
            );
          })}
        </div>
      ) : null}

      <div className="mt-auto pt-5">
        <div className="flex items-end justify-between gap-3 border-t border-border/70 pt-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Consultation fee
            </p>
            <p className="mt-1 font-heading text-lg font-bold text-foreground">
              {formatCurrency(doctor.consultationFee)}
            </p>
          </div>
          <div className="text-right">
            {hasRatings ? (
              <p
                className="flex items-center justify-end gap-1 text-sm font-semibold text-foreground"
                aria-label={`Rated ${formatRating(doctor.averageRating)} out of 5 from ${totalRatings} ${totalRatings === 1 ? "rating" : "ratings"}`}
              >
                <Star
                  aria-hidden="true"
                  className="size-4 fill-amber-400 text-amber-400"
                />
                {formatRating(doctor.averageRating)}
                <span className="text-xs font-normal text-muted-foreground">
                  ({totalRatings})
                </span>
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">No ratings yet</p>
            )}
            {showProfileLink ? (
              <Link
                href={profileHref}
                className="mt-1.5 inline-flex items-center gap-1 rounded-md text-xs font-semibold text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                View profile
                <ArrowUpRight aria-hidden="true" className="size-3.5" />
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
