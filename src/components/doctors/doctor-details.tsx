"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { MotionConfig, motion } from "framer-motion";
import { ChevronRight } from "lucide-react";

import { DoctorAvailability } from "@/components/doctors/doctor-availability";
import {
  DoctorProfileSection,
  DoctorUnavailableState,
} from "@/components/doctors/doctor-profile-section";
import { useDoctorDetail } from "@/hooks/use-doctor-detail";

const BREADCRUMB_LINK_CLASS =
  "rounded-md transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export function DoctorDetails() {
  const params = useParams<{ doctorId: string }>();
  const rawDoctorId = params?.doctorId;
  const doctorId =
    typeof rawDoctorId === "string" ? rawDoctorId.trim() : "";

  const detailQuery = useDoctorDetail(doctorId);
  const doctorName = detailQuery.data?.name?.trim();

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <li className="shrink-0">
              <Link href="/" className={BREADCRUMB_LINK_CLASS}>
                Home
              </Link>
            </li>
            <li aria-hidden="true" className="shrink-0">
              <ChevronRight className="size-3.5" />
            </li>
            <li className="shrink-0">
              <Link
                href="/doctors"
                className={BREADCRUMB_LINK_CLASS}
              >
                Doctors
              </Link>
            </li>
            <li aria-hidden="true" className="shrink-0">
              <ChevronRight className="size-3.5" />
            </li>
            <li className="min-w-0">
              <span
                aria-current="page"
                className="block truncate text-foreground"
              >
                {doctorName || "Doctor profile"}
              </span>
            </li>
          </ol>
        </nav>

        {doctorId ? (
          <>
            <DoctorProfileSection query={detailQuery} />

            <DoctorAvailability
              doctorId={doctorId}
              doctor={detailQuery.data}
            />
          </>
        ) : (
          <DoctorUnavailableState variant="invalid" />
        )}
      </motion.div>
    </MotionConfig>
  );
}
