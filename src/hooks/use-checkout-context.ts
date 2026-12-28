"use client";

import { useSyncExternalStore } from "react";

import {
  getCheckoutContextServerSnapshot,
  getCheckoutContextSnapshot,
  subscribeToCheckoutContext,
} from "@/lib/checkout-context";

export function useCheckoutContext() {
  return useSyncExternalStore(
    subscribeToCheckoutContext,
    getCheckoutContextSnapshot,
    getCheckoutContextServerSnapshot
  );
}
