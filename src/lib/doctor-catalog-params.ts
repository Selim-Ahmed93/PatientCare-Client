import type { DoctorQueryParams, DoctorSort } from "@/types/doctor";

export const DOCTORS_PAGE_SIZE = 12;
export const ALL_DEPARTMENTS_VALUE = "all";
export const DEFAULT_DOCTOR_SORT: DoctorSort = "newest";

export interface DoctorSortOption {
  value: DoctorSort;
  label: string;
}

export const DOCTOR_SORT_OPTIONS: DoctorSortOption[] = [
  { value: "newest", label: "Newest first" },
  { value: "fee_asc", label: "Fee: low to high" },
  { value: "fee_desc", label: "Fee: high to low" },
  { value: "rating", label: "Highest rated" },
  { value: "experience", label: "Most experienced" },
];

const DOCTOR_SORT_VALUES = new Set<DoctorSort>(
  DOCTOR_SORT_OPTIONS.map((option) => option.value)
);

const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i;

export interface DoctorCatalogState {
  search: string;
  departmentId: string;
  minFee: string;
  maxFee: string;
  city: string;
  sort: DoctorSort;
  page: number;
}

export interface DoctorFilterDraft {
  search: string;
  departmentId: string;
  minFee: string;
  maxFee: string;
  city: string;
}

export function isDoctorSort(value: unknown): value is DoctorSort {
  return (
    typeof value === "string" &&
    DOCTOR_SORT_VALUES.has(value as DoctorSort)
  );
}

export function parseFeeInput(value: string): number | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return undefined;
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return undefined;
  }

  return parsed;
}

function parseSearchParam(value: string | null): string {
  const trimmed = value?.trim() ?? "";
  if (trimmed.length < 2 || trimmed.length > 100) {
    return "";
  }

  return trimmed;
}

function parseDepartmentIdParam(value: string | null): string {
  const trimmed = value?.trim() ?? "";
  return OBJECT_ID_PATTERN.test(trimmed) ? trimmed.toLowerCase() : "";
}

function parseFeeParam(value: string | null): string {
  if (value === null) {
    return "";
  }

  const parsed = parseFeeInput(value);
  return parsed === undefined ? "" : String(parsed);
}

function parseCityParam(value: string | null): string {
  const trimmed = value?.trim() ?? "";
  if (!trimmed || trimmed.length > 100) {
    return "";
  }

  return trimmed;
}

function parsePageParam(value: string | null): number {
  if (!value) {
    return 1;
  }

  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed >= 1 ? parsed : 1;
}

export function parseDoctorCatalogParams(
  searchParams: URLSearchParams
): DoctorCatalogState {
  const sort = searchParams.get("sort");

  return {
    search: parseSearchParam(searchParams.get("search")),
    departmentId: parseDepartmentIdParam(searchParams.get("departmentId")),
    minFee: parseFeeParam(searchParams.get("minFee")),
    maxFee: parseFeeParam(searchParams.get("maxFee")),
    city: parseCityParam(searchParams.get("city")),
    sort: isDoctorSort(sort) ? sort : DEFAULT_DOCTOR_SORT,
    page: parsePageParam(searchParams.get("page")),
  };
}

export function getDoctorFilterDraft(
  state: DoctorCatalogState
): DoctorFilterDraft {
  return {
    search: state.search,
    departmentId: state.departmentId,
    minFee: state.minFee,
    maxFee: state.maxFee,
    city: state.city,
  };
}

export function validateDoctorFilterDraft(
  draft: DoctorFilterDraft
): string | null {
  const search = draft.search.trim();
  const city = draft.city.trim();

  if (search.length === 1) {
    return "Enter at least 2 characters to search.";
  }

  if (search.length > 100) {
    return "Search must be 100 characters or fewer.";
  }

  if (city.length > 100) {
    return "City must be 100 characters or fewer.";
  }

  const hasMinFee = Boolean(draft.minFee.trim());
  const hasMaxFee = Boolean(draft.maxFee.trim());
  const minFee = parseFeeInput(draft.minFee);
  const maxFee = parseFeeInput(draft.maxFee);

  if (hasMinFee && minFee === undefined) {
    return "Minimum fee must be a valid non-negative number.";
  }

  if (hasMaxFee && maxFee === undefined) {
    return "Maximum fee must be a valid non-negative number.";
  }

  if (
    minFee !== undefined &&
    maxFee !== undefined &&
    minFee > maxFee
  ) {
    return "Minimum fee cannot be greater than maximum fee.";
  }

  return null;
}

export function clearDoctorFilters(
  state: DoctorCatalogState
): DoctorCatalogState {
  return {
    ...state,
    search: "",
    departmentId: "",
    minFee: "",
    maxFee: "",
    city: "",
    page: 1,
  };
}

export function countActiveDoctorFilters(
  state: DoctorCatalogState
): number {
  let count = 0;

  if (state.search.trim()) count += 1;
  if (state.departmentId) count += 1;
  if (state.minFee.trim()) count += 1;
  if (state.maxFee.trim()) count += 1;
  if (state.city.trim()) count += 1;

  return count;
}

export function toDoctorQueryParams(
  state: DoctorCatalogState
): DoctorQueryParams {
  const search = state.search.trim();
  const city = state.city.trim();

  return {
    search: search.length >= 2 ? search : undefined,
    departmentId: state.departmentId || undefined,
    minFee: parseFeeInput(state.minFee),
    maxFee: parseFeeInput(state.maxFee),
    city: city || undefined,
    sort: state.sort,
    page: state.page,
    limit: DOCTORS_PAGE_SIZE,
  };
}

export function buildDoctorCatalogHref(
  state: DoctorCatalogState
): string {
  const params = new URLSearchParams();

  const search = state.search.trim();
  const city = state.city.trim();
  const minFee = parseFeeInput(state.minFee);
  const maxFee = parseFeeInput(state.maxFee);

  if (search.length >= 2) {
    params.set("search", search);
  }
  if (state.departmentId) {
    params.set("departmentId", state.departmentId);
  }
  if (minFee !== undefined) {
    params.set("minFee", String(minFee));
  }
  if (maxFee !== undefined) {
    params.set("maxFee", String(maxFee));
  }
  if (city && city.length <= 100) {
    params.set("city", city);
  }
  if (state.sort !== DEFAULT_DOCTOR_SORT) {
    params.set("sort", state.sort);
  }
  if (state.page > 1) {
    params.set("page", String(state.page));
  }

  const query = params.toString();
  return query ? `/doctors?${query}` : "/doctors";
}
