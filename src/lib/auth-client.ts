import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

const DEFAULT_AUTH_BASE_URL = "http://localhost:5000";
const API_V1_SUFFIX_PATTERN = /\/api\/v1$/i;

function resolveAuthBaseUrl(): string {
  const configured =
    process.env.NEXT_PUBLIC_API_URL?.trim() || DEFAULT_AUTH_BASE_URL;
  const normalized = configured
    .replace(/\/+$/, "")
    .replace(API_V1_SUFFIX_PATTERN, "");

  return normalized || DEFAULT_AUTH_BASE_URL;
}

/**
 * BetterAuth is mounted at `${origin}/api/auth` on the backend.
 * `NEXT_PUBLIC_API_URL` points at the backend origin (optionally with
 * `/api/v1`), so the auth client removes the REST prefix before
 * BetterAuth appends its own `/api/auth` base path.
 */
export const AUTH_BASE_URL = resolveAuthBaseUrl();

export const authClient = createAuthClient({
  baseURL: AUTH_BASE_URL,
  basePath: "/api/auth",
  fetchOptions: {
    credentials: "include",
  },
  plugins: [
    inferAdditionalFields({
      user: {
        role: {
          type: "string",
          input: false,
          defaultValue: "USER",
        },
        status: {
          type: "string",
          input: false,
          defaultValue: "ACTIVE",
        },
        phone: {
          type: "string",
          required: false,
          input: true,
        },
        bio: {
          type: "string",
          required: false,
          input: true,
        },
      },
    }),
  ],
});
