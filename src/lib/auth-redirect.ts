export const DEFAULT_AUTH_REDIRECT = "/";

const REDIRECT_BASE_ORIGIN = "http://patientcare.local";

/**
 * Accepts only internal, relative redirect targets. Anything that could
 * leave the app (absolute URLs, protocol-relative URLs, auth loops) falls
 * back to the homepage.
 */
export function getSafeRedirectPath(
  value: string | string[] | null | undefined
): string {
  const candidate = Array.isArray(value) ? value[0] : value;

  if (!candidate) {
    return DEFAULT_AUTH_REDIRECT;
  }

  const trimmed = candidate.trim();

  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/\\") ||
    /[\u0000-\u001f\u007f]/.test(trimmed)
  ) {
    return DEFAULT_AUTH_REDIRECT;
  }

  try {
    const resolved = new URL(trimmed, REDIRECT_BASE_ORIGIN);

    if (resolved.origin !== REDIRECT_BASE_ORIGIN) {
      return DEFAULT_AUTH_REDIRECT;
    }

    if (
      resolved.pathname === "/login" ||
      resolved.pathname === "/register"
    ) {
      return DEFAULT_AUTH_REDIRECT;
    }

    return `${resolved.pathname}${resolved.search}${resolved.hash}`;
  } catch {
    return DEFAULT_AUTH_REDIRECT;
  }
}

export function buildAuthHref(
  pathname: "/login" | "/register",
  redirectTo: string
): string {
  const safeRedirect = getSafeRedirectPath(redirectTo);

  if (safeRedirect === DEFAULT_AUTH_REDIRECT) {
    return pathname;
  }

  return `${pathname}?redirect=${encodeURIComponent(safeRedirect)}`;
}
