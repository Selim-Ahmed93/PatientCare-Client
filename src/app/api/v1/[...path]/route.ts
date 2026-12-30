import type { NextRequest } from "next/server";

import { proxyBackendRequest } from "@/lib/server/backend-proxy";

interface ApiV1RouteContext {
  params: Promise<{ path: string[] }>;
}

async function handleRequest(
  request: NextRequest,
  context: ApiV1RouteContext
): Promise<Response> {
  const { path } = await context.params;

  return proxyBackendRequest(request, {
    mountPath: "/api/v1",
    segments: path,
    excludedPathPrefixes: ["payments/webhook"],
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
