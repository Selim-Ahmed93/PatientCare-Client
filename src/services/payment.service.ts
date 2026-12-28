import { apiFetch, ApiError } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import type {
  CheckoutSession,
  CreateCheckoutSessionInput,
  MyPaymentsQueryParams,
  PaymentsListData,
} from "@/types/payment";

function buildQueryString(
  entries: Array<[string, string | number | undefined]>
): string {
  const searchParams = new URLSearchParams();

  for (const [key, value] of entries) {
    if (value !== undefined && value !== "") {
      searchParams.set(key, String(value));
    }
  }

  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

function normalizePaymentsListData(
  data: PaymentsListData | null | undefined,
  fallbackPage = 1,
  fallbackLimit = 10
): PaymentsListData {
  const payments = Array.isArray(data?.payments) ? data.payments : [];

  return {
    payments,
    pagination: {
      page: data?.pagination?.page ?? fallbackPage,
      limit: data?.pagination?.limit ?? fallbackLimit,
      total: data?.pagination?.total ?? payments.length,
      totalPages: data?.pagination?.totalPages ?? 0,
    },
  };
}

export async function createCheckoutSession(
  input: CreateCheckoutSessionInput
): Promise<CheckoutSession> {
  const appointmentId = input.appointmentId.trim();

  const response = await apiFetch<ApiResponse<CheckoutSession>>(
    "/payments/checkout-session",
    {
      method: "POST",
      body: { appointmentId },
    }
  );

  const data = response?.data;

  if (
    !data ||
    typeof data.paymentId !== "string" ||
    !data.paymentId.trim() ||
    typeof data.checkoutUrl !== "string" ||
    !data.checkoutUrl.trim()
  ) {
    throw new ApiError(
      "The payment service returned an incomplete checkout session.",
      502,
      response
    );
  }

  let checkoutUrl: URL;

  try {
    checkoutUrl = new URL(data.checkoutUrl.trim());
  } catch {
    throw new ApiError(
      "The payment service returned an invalid checkout URL.",
      502,
      response
    );
  }

  if (checkoutUrl.protocol !== "https:" && checkoutUrl.protocol !== "http:") {
    throw new ApiError(
      "The payment service returned an unsupported checkout URL.",
      502,
      response
    );
  }

  return {
    paymentId: data.paymentId.trim(),
    checkoutUrl: checkoutUrl.toString(),
  };
}

export async function getMyPayments(
  params: MyPaymentsQueryParams = {}
): Promise<PaymentsListData> {
  const query = buildQueryString([
    ["page", params.page],
    ["limit", params.limit],
  ]);

  const response = await apiFetch<ApiResponse<PaymentsListData>>(
    `/payments/me${query}`
  );

  return normalizePaymentsListData(
    response.data,
    params.page ?? 1,
    params.limit ?? 10
  );
}
