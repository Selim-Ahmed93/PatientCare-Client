"use client";

import { useEffect, useState } from "react";

/**
 * Returns the current timestamp and updates on an interval so hold expiry
 * states can update without mutating backend-owned appointment statuses.
 */
export function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [intervalMs]);

  return now;
}
