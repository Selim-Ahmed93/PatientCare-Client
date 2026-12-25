"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage } from "@/lib/auth-errors";

export function useSignOut() {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const signOut = useCallback(
    async (onSuccess?: () => void) => {
      if (isSigningOut) {
        return;
      }

      setIsSigningOut(true);

      try {
        const { error } = await authClient.signOut();

        if (error) {
          toast.error(getAuthErrorMessage(error, "sign-out"));
          return;
        }

        toast.success("You have been signed out.");
        onSuccess?.();
        router.refresh();
      } catch (error) {
        toast.error(getAuthErrorMessage(error, "sign-out"));
      } finally {
        setIsSigningOut(false);
      }
    },
    [isSigningOut, router]
  );

  return { signOut, isSigningOut };
}
