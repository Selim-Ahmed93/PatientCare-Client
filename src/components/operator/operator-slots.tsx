"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  CalendarDays,
  CalendarPlus,
  RefreshCw,
} from "lucide-react";

import { RoleGate } from "@/components/auth/role-gate";
import { OperatorSlotCard } from "@/components/operator/operator-slot-card";
import { OperatorSlotForm } from "@/components/operator/slot-form";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMySlots } from "@/hooks/use-operator-slots";
import { useNow } from "@/hooks/use-now";
import {
  canEditOperatorSlot,
  normalizeSlotStatus,
  slotToFormValues,
} from "@/lib/operator-slot";
import { formatSlotDate, groupSlotsByDate } from "@/lib/slot-format";
import { cn } from "@/lib/utils";
import type { OperatorSlot } from "@/types/slot";

function OperatorSlotsSkeleton() {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">
        Loading your availability slots...
      </span>
      <div aria-hidden="true" className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-5 w-56" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton
              key={index}
              className="h-56 w-full rounded-2xl bg-card"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function OperatorSlotsContent() {
  const now = useNow(15_000);
  const slotsQuery = useMySlots();
  const slots = useMemo(
    () => slotsQuery.data ?? [],
    [slotsQuery.data]
  );

  const formSectionRef = useRef<HTMLDivElement>(null);
  const formHeadingRef = useRef<HTMLHeadingElement>(null);
  const previousEditingIdRef = useRef<string | null>(null);

  const [editingSlotSnapshot, setEditingSlotSnapshot] =
    useState<OperatorSlot | null>(null);

  const currentEditingSlot = useMemo(
    () =>
      editingSlotSnapshot
        ? slots.find(
            (slot) => slot._id === editingSlotSnapshot._id
          ) ?? null
        : null,
    [editingSlotSnapshot, slots]
  );
  const effectiveEditingSlot =
    editingSlotSnapshot &&
    currentEditingSlot &&
    canEditOperatorSlot(currentEditingSlot, now) &&
    currentEditingSlot.status === editingSlotSnapshot.status &&
    (currentEditingSlot.updatedAt ?? "") ===
      (editingSlotSnapshot.updatedAt ?? "")
      ? currentEditingSlot
      : null;
  const effectiveEditingSlotId = effectiveEditingSlot?._id ?? null;

  useEffect(() => {
    const previousId = previousEditingIdRef.current;
    previousEditingIdRef.current = effectiveEditingSlotId;

    if (
      !effectiveEditingSlotId ||
      effectiveEditingSlotId === previousId
    ) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    formSectionRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
    formHeadingRef.current?.focus({ preventScroll: true });
  }, [effectiveEditingSlotId]);

  const stats = useMemo(() => {
    let available = 0;
    let held = 0;
    let booked = 0;
    let cancelled = 0;

    for (const slot of slots) {
      const status = normalizeSlotStatus(slot.status);

      if (status === "AVAILABLE") {
        available += 1;
      } else if (status === "HELD") {
        held += 1;
      } else if (status === "BOOKED") {
        booked += 1;
      } else if (status === "CANCELLED") {
        cancelled += 1;
      }
    }

    return { available, held, booked, cancelled };
  }, [slots]);

  const groups = useMemo(() => groupSlotsByDate(slots), [slots]);
  const hasLoadedData = Boolean(slotsQuery.data);

  let slotsSummary = "Loading your availability slots...";

  if (slotsQuery.isError && !hasLoadedData) {
    slotsSummary = "Your availability slots could not be loaded.";
  } else if (!slotsQuery.isPending) {
    if (slots.length === 0) {
      slotsSummary = "No availability slots created yet.";
    } else {
      slotsSummary = `${slots.length} ${
        slots.length === 1 ? "slot" : "slots"
      }: ${stats.available} available, ${stats.held} held, ${
        stats.booked
      } booked, ${stats.cancelled} cancelled.`;
    }
  }

  const handleEditSlot = (slot: OperatorSlot) => {
    if (!canEditOperatorSlot(slot, now)) {
      return;
    }

    setEditingSlotSnapshot({ ...slot });
  };

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">
            Operator availability
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Manage Slots
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Create your future availability slots and manage only
            your own available slots. Held and booked slots cannot
            be edited or cancelled.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={() => {
            void slotsQuery.refetch();
          }}
          disabled={slotsQuery.isFetching}
          className="h-10 w-fit rounded-xl bg-white px-4 text-sm font-semibold"
        >
          <RefreshCw
            aria-hidden="true"
            className={cn(
              "size-4",
              slotsQuery.isFetching && "animate-spin"
            )}
          />
          {slotsQuery.isFetching
            ? "Refreshing..."
            : "Refresh slots"}
        </Button>
      </div>

      <div ref={formSectionRef} className="mt-6 scroll-mt-24">
        <OperatorSlotForm
          key={
            effectiveEditingSlot
              ? `edit-${effectiveEditingSlot._id}`
              : "create"
          }
          mode={effectiveEditingSlot ? "edit" : "create"}
          slotId={effectiveEditingSlot?._id}
          initialValues={
            effectiveEditingSlot
              ? slotToFormValues(effectiveEditingSlot)
              : undefined
          }
          headingRef={formHeadingRef}
          onCancelEdit={
            effectiveEditingSlot
              ? () => setEditingSlotSnapshot(null)
              : undefined
          }
          onSaved={() => {
            setEditingSlotSnapshot(null);
          }}
        />
      </div>

      <section
        aria-labelledby="operator-slots-heading"
        className="mt-8 rounded-3xl border border-border/70 bg-card p-5 shadow-xs sm:p-6"
      >
        <div className="flex flex-col gap-2">
          <h2
            id="operator-slots-heading"
            className="font-heading text-xl font-bold tracking-tight text-foreground"
          >
            Your availability slots
          </h2>
          <p
            role="status"
            aria-live="polite"
            className="text-sm text-muted-foreground"
          >
            {slotsSummary}
          </p>
        </div>

        <div
          className="mt-5"
          aria-busy={slotsQuery.isFetching ? "true" : undefined}
        >
          {slotsQuery.isPending ? (
            <OperatorSlotsSkeleton />
          ) : slotsQuery.isError && !hasLoadedData ? (
            <ErrorState
              title="We couldn't load your slots"
              description={slotsQuery.error.message}
              onRetry={() => {
                void slotsQuery.refetch();
              }}
              isRetrying={slotsQuery.isFetching}
            />
          ) : slots.length === 0 ? (
            <EmptyState
              icon={CalendarPlus}
              title="No availability slots yet"
              description="Use the form above to create your first future slot. Created slots appear here and in your public doctor profile."
            />
          ) : (
            <div className="space-y-7">
              {groups.map((group) => {
                const headingId = `operator-slot-date-${group.dateKey}`;

                return (
                  <section
                    key={group.dateKey}
                    aria-labelledby={headingId}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <CalendarDays
                          aria-hidden="true"
                          className="size-4 text-primary"
                        />
                        <h3
                          id={headingId}
                          className="font-heading text-base font-semibold text-foreground"
                        >
                          {formatSlotDate(group.dateKey)}
                        </h3>
                      </div>
                      <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
                        {group.slots.length}{" "}
                        {group.slots.length === 1
                          ? "slot"
                          : "slots"}
                      </span>
                    </div>

                    <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {group.slots.map((slot) => (
                        <li key={slot._id}>
                          <OperatorSlotCard
                            slot={slot}
                            nowMs={now}
                            isEditing={
                              effectiveEditingSlot?._id === slot._id
                            }
                            onEdit={handleEditSlot}
                          />
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export function OperatorSlots() {
  return (
    <RoleGate
      allowedRole="OPERATOR"
      loadingLabel="Checking operator slot management access..."
    >
      <OperatorSlotsContent />
    </RoleGate>
  );
}
