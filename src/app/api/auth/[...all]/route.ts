import type { NextRequest } from "next/server";

import { proxyBackendRequest } from "@/lib/server/backend-proxy";

interface AuthRouteContext {
  params: Promise<{ all: string[] }>;
}

async function handleRequest(
  request: NextRequest,
  context: AuthRouteContext
): Promise<Response> {
  const { all } = await context.params;

  return proxyBackendRequest(request, {
    mountPath: "/api/auth",
    segments: all,
  });
}

export {
  handleRequest as DELETE,
  handleRequest as GET,
  handleRequest as HEAD,
  handleRequest as OPTIONS,
  handleRequest as PATCH,
  handleRequest as POST,
  handleRequest as PUT,
};
