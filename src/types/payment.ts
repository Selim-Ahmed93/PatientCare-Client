export const PAYMENT_STATUSES = [
  "PENDING",
  "PAID",
  "FAILED",
  "REFUNDED",
] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

/**
 * Payment record returned by GET /api/v1/payments/me.
 * The backend converts `amount` from minor units to major units.
 */
export interface Payment {
  _id: string;
  appointmentId: string;
  doctorId: string;
  amount: number;
  currency: string;
  status: PaymentStatus | string;
  provider: string;
  createdAt: string;
  updatedAt?: string;
  paidAt?: string | null;
  refundedAt?: string | null;
}

export interface PaymentPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaymentsListData {
  payments: Payment[];
  pagination: PaymentPagination;
}

export interface MyPaymentsQueryParams {
  page?: number;
  limit?: number;
}

export interface CreateCheckoutSessionInput {
  appointmentId: string;
}

/**
 * Response data from POST /api/v1/payments/checkout-session.
 */
export interface CheckoutSession {
  paymentId: string;
  checkoutUrl: string;
}
