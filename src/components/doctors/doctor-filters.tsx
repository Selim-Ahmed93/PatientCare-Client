"use client";

import { useId, useState, type FormEvent } from "react";
import {
  AlertCircle,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Stethoscope,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDepartments } from "@/hooks/use-departments";
import {
  ALL_DEPARTMENTS_VALUE,
  getDoctorFilterDraft,
  validateDoctorFilterDraft,
  type DoctorCatalogState,
  type DoctorFilterDraft,
} from "@/lib/doctor-catalog-params";

interface DoctorFiltersProps {
  filters: DoctorCatalogState;
  activeFilterCount: number;
  onApply: (next: DoctorCatalogState) => void;
  onClear: () => void;
}

export function DoctorFilters({
  filters,
  activeFilterCount,
  onApply,
  onClear,
}: DoctorFiltersProps) {
  const searchId = useId();
  const departmentLabelId = useId();
  const minFeeId = useId();
  const maxFeeId = useId();
  const cityId = useId();
  const formErrorId = useId();

  const [draft, setDraft] = useState<DoctorFilterDraft>(() =>
    getDoctorFilterDraft(filters)
  );
  const [formError, setFormError] = useState<string | null>(null);

  const {
    data: departments = [],
    isPending: departmentsPending,
    isError: departmentsError,
    refetch: refetchDepartments,
    isFetching: departmentsFetching,
  } = useDepartments();

  const departmentItems = [
    { label: "All departments", value: ALL_DEPARTMENTS_VALUE },
    ...departments.map((department) => ({
      label: department.name,
      value: department._id,
    })),
  ];

  if (
    draft.departmentId &&
    !departments.some(
      (department) => department._id === draft.departmentId
    )
  ) {
    departmentItems.push({
      label: "Selected department",
      value: draft.departmentId,
    });
  }

  const updateDraft = (field: keyof DoctorFilterDraft, value: string) => {
    setDraft((current) => ({ ...current, [field]: value }));
    if (formError) {
      setFormError(null);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationError = validateDoctorFilterDraft(draft);
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setFormError(null);
    onApply({
      ...filters,
      search: draft.search.trim(),
      departmentId: draft.departmentId,
      minFee: draft.minFee.trim(),
      maxFee: draft.maxFee.trim(),
      city: draft.city.trim(),
      page: 1,
    });
  };

  const handleClear = () => {
    setFormError(null);
    onClear();
  };

  return (
    <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary ring-1 ring-primary/10">
            <SlidersHorizontal aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h2 className="font-heading text-base font-semibold text-foreground">
              Filter doctors
            </h2>
            <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
              Combine filters to narrow your search
            </p>
          </div>
        </div>
        {activeFilterCount > 0 ? (
          <span
            aria-label={`${activeFilterCount} active ${activeFilterCount === 1 ? "filter" : "filters"}`}
            className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-primary/10 px-2 text-xs font-semibold text-primary"
          >
            {activeFilterCount}
          </span>
        ) : null}
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        role="search"
        aria-label="Filter doctors"
        className="mt-6 space-y-5"
      >
        <div className="space-y-1.5">
          <label
            htmlFor={searchId}
            className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
          >
            Search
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
              value={draft.search}
              onChange={(event) =>
                updateDraft("search", event.target.value)
              }
              placeholder="Specialty, title, clinic, or city"
              autoComplete="off"
              maxLength={100}
              aria-describedby={formError ? formErrorId : undefined}
              className="h-11 rounded-xl border-border bg-white pl-9 pr-3 text-sm shadow-xs"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <span
            id={departmentLabelId}
            className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
          >
            Department
          </span>
          <Select
            items={departmentItems}
            value={draft.departmentId || ALL_DEPARTMENTS_VALUE}
            onValueChange={(value) => {
              if (typeof value === "string" && value) {
                updateDraft(
                  "departmentId",
                  value === ALL_DEPARTMENTS_VALUE ? "" : value
                );
              }
            }}
            disabled={departmentsPending}
          >
            <SelectTrigger
              aria-labelledby={departmentLabelId}
              className="h-11! w-full rounded-xl border-border bg-white px-3 text-sm shadow-xs data-[size=default]:h-11!"
            >
              <Stethoscope
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground"
              />
              <SelectValue
                placeholder={
                  departmentsPending
                    ? "Loading departments..."
                    : "All departments"
                }
              />
            </SelectTrigger>
            <SelectContent align="start" className="max-h-72">
              {departmentItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {departmentsError ? (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              <span className="flex items-start gap-1.5">
                <AlertCircle
                  aria-hidden="true"
                  className="mt-0.5 size-3.5 shrink-0"
                />
                Departments could not be loaded. Other filters still work.
              </span>
              <button
                type="button"
                onClick={() => {
                  void refetchDepartments();
                }}
                disabled={departmentsFetching}
                className="rounded-md font-semibold underline underline-offset-4 transition-colors hover:text-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 disabled:opacity-60"
              >
                {departmentsFetching ? "Retrying..." : "Try again"}
              </button>
            </div>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label
              htmlFor={minFeeId}
              className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
            >
              Min fee
            </label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-foreground"
              >
                ৳
              </span>
              <Input
                id={minFeeId}
                name="minFee"
                type="number"
                inputMode="decimal"
                min={0}
                step="any"
                value={draft.minFee}
                onChange={(event) =>
                  updateDraft("minFee", event.target.value)
                }
                placeholder="Min"
                aria-describedby={formError ? formErrorId : undefined}
                className="h-11 rounded-xl border-border bg-white pl-7 pr-2.5 text-sm shadow-xs"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={maxFeeId}
              className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
            >
              Max fee
            </label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-foreground"
              >
                ৳
              </span>
              <Input
                id={maxFeeId}
                name="maxFee"
                type="number"
                inputMode="decimal"
                min={0}
                step="any"
                value={draft.maxFee}
                onChange={(event) =>
                  updateDraft("maxFee", event.target.value)
                }
                placeholder="Max"
                aria-describedby={formError ? formErrorId : undefined}
                className="h-11 rounded-xl border-border bg-white pl-7 pr-2.5 text-sm shadow-xs"
              />
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={cityId}
            className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
          >
            City
          </label>
          <div className="relative">
            <MapPin
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id={cityId}
              name="city"
              type="text"
              value={draft.city}
              onChange={(event) => updateDraft("city", event.target.value)}
              placeholder="e.g. Dhaka"
              autoComplete="address-level2"
              maxLength={100}
              aria-describedby={formError ? formErrorId : undefined}
              className="h-11 rounded-xl border-border bg-white pl-9 pr-3 text-sm shadow-xs"
            />
          </div>
        </div>

        {formError ? (
          <div
            id={formErrorId}
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-xs leading-5 text-destructive"
          >
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 size-3.5 shrink-0"
            />
            <span>{formError}</span>
          </div>
        ) : null}

        <div className="space-y-2 pt-1">
          <Button
            type="submit"
            size="lg"
            className="h-11 w-full rounded-xl px-4 text-sm font-semibold shadow-sm shadow-primary/20 hover:bg-primary/90"
          >
            <Search aria-hidden="true" className="size-4" />
            Apply filters
          </Button>
          {activeFilterCount > 0 ? (
            <Button
              type="button"
              variant="ghost"
              size="lg"
              onClick={handleClear}
              className="h-10 w-full rounded-xl px-4 text-sm font-semibold text-muted-foreground"
            >
              <RotateCcw aria-hidden="true" className="size-4" />
              Clear filters
            </Button>
          ) : null}
        </div>
      </form>
    </div>
  );
}
