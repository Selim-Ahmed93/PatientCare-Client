import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

const DEFAULT_APP_ORIGIN = "http://localhost:3000";

function resolveAuthBaseUrl(): string {
  if (typeof window !== "undefined") {
    return window.location.origin;
  }

  const deploymentUrl = process.env.VERCEL_URL?.trim();

  if (deploymentUrl) {
    try {
      const url = deploymentUrl.includes("://")
        ? deploymentUrl
        : `https://${deploymentUrl}`;

      return new URL(url).origin;
    } catch {
      return DEFAULT_APP_ORIGIN;
    }
  }

  return DEFAULT_APP_ORIGIN;
}

/**
 * Auth requests stay on the frontend origin. The Next.js route handler at
 * `/api/auth/*` forwards them to the backend at `BACKEND_ORIGIN`.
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
