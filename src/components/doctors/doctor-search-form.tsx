"use client";

import { useId, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, MapPin, Search, Stethoscope } from "lucide-react";
import { toast } from "sonner";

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

const ALL_DEPARTMENTS = "all";

export function DoctorSearchForm() {
  const router = useRouter();
  const searchInputId = useId();
  const departmentLabelId = useId();
  const cityInputId = useId();

  const [search, setSearch] = useState("");
  const [departmentId, setDepartmentId] = useState(ALL_DEPARTMENTS);
  const [city, setCity] = useState("");

  const {
    data: departments = [],
    isPending,
    isError,
    refetch,
    isFetching,
  } = useDepartments();

  const departmentItems = [
    { label: "All departments", value: ALL_DEPARTMENTS },
    ...departments.map((department) => ({
      label: department.name,
      value: department._id,
    })),
  ];

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedSearch = search.trim();
    const trimmedCity = city.trim();

    if (trimmedSearch.length === 1) {
      toast.error("Please enter at least 2 characters to search.");
      return;
    }

    const params = new URLSearchParams();

    if (trimmedSearch) {
      params.set("search", trimmedSearch);
    }
    if (departmentId !== ALL_DEPARTMENTS) {
      params.set("departmentId", departmentId);
    }
    if (trimmedCity) {
      params.set("city", trimmedCity);
    }

    const query = params.toString();
    router.push(query ? `/doctors?${query}` : "/doctors");
  };

  return (
    <div className="rounded-2xl border border-border/80 bg-card/95 p-4 shadow-[0_24px_60px_-32px_rgba(15,118,110,0.4)] backdrop-blur-sm sm:p-5">
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label="Find a doctor"
        className="grid gap-4 lg:grid-cols-[1.4fr_1.1fr_0.9fr_auto] lg:items-end"
      >
        <div className="space-y-1.5">
          <label
            htmlFor={searchInputId}
            className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
          >
            Search
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id={searchInputId}
              name="search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Doctor, specialty, or clinic"
              autoComplete="off"
              maxLength={100}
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
            value={departmentId}
            onValueChange={(value) => {
              if (typeof value === "string" && value) {
                setDepartmentId(value);
              }
            }}
            disabled={isPending}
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
                placeholder={isPending ? "Loading departments..." : "All departments"}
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
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={cityInputId}
            className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
          >
            City
          </label>
          <div className="relative">
            <MapPin
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id={cityInputId}
              name="city"
              type="text"
              value={city}
              onChange={(event) => setCity(event.target.value)}
              placeholder="e.g. Dhaka"
              autoComplete="address-level2"
              maxLength={100}
              className="h-11 rounded-xl border-border bg-white pl-9 pr-3 text-sm shadow-xs"
            />
          </div>
        </div>

        <Button
          type="submit"
          size="lg"
          className="h-11 w-full rounded-xl px-6 text-sm font-semibold shadow-sm shadow-primary/20 hover:bg-primary/90"
        >
          <Search aria-hidden="true" className="size-4" />
          Search Doctors
        </Button>
      </form>

      {isError ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
          <span className="flex items-center gap-2">
            <AlertCircle aria-hidden="true" className="size-4 shrink-0" />
            Departments could not be loaded. You can still search by keyword or city.
          </span>
          <button
            type="button"
            onClick={() => {
              void refetch();
            }}
            disabled={isFetching}
            className="rounded-md font-semibold underline underline-offset-4 transition-colors hover:text-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 disabled:opacity-60"
          >
            {isFetching ? "Retrying..." : "Try again"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
