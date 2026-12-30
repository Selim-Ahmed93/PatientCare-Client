import type { NextRequest } from "next/server";

const HOP_BY_HOP_HEADERS = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "proxy-connection",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
]);

const REQUEST_HEADERS_NOT_FORWARDED = new Set([
  ...HOP_BY_HOP_HEADERS,
  "accept-encoding",
  "content-length",
  "forwarded",
  "host",
  "x-forwarded-host",
  "x-forwarded-proto",
]);

const RESPONSE_HEADERS_NOT_FORWARDED = new Set([
  ...HOP_BY_HOP_HEADERS,
  "content-encoding",
  "content-length",
  "set-cookie",
]);

interface BackendProxyOptions {
  mountPath: `/api/${string}`;
  segments: string[];
  excludedPathPrefixes?: readonly string[];
}

function createErrorResponse(status: number, message: string): Response {
  return Response.json(
    { success: false, message },
    {
      status,
      headers: {
        "cache-control": "no-store",
      },
    }
  );
}

function getBackendOrigin(): URL {
  const configured = process.env.BACKEND_ORIGIN?.trim();

  if (!configured) {
    throw new Error("BACKEND_ORIGIN is not configured.");
  }

  let origin: URL;

  try {
    origin = new URL(configured);
  } catch {
    throw new Error("BACKEND_ORIGIN is not a valid URL.");
  }

  if (
    (origin.protocol !== "http:" && origin.protocol !== "https:") ||
    origin.username ||
    origin.password ||
    origin.search ||
    origin.hash ||
    (origin.pathname !== "/" && origin.pathname !== "")
  ) {
    throw new Error("BACKEND_ORIGIN must be an HTTP(S) origin without a path.");
  }

  return new URL(origin.origin);
}

function matchesExcludedPath(
  segments: string[],
  excludedPathPrefixes: readonly string[]
): boolean {
  return excludedPathPrefixes.some((prefix) => {
    const prefixSegments = prefix
      .split("/")
      .filter(Boolean)
      .map((segment) => segment.toLowerCase());

    return (
      prefixSegments.length > 0 &&
      segments.length >= prefixSegments.length &&
      prefixSegments.every(
        (segment, index) => segments[index]?.toLowerCase() === segment
      )
    );
  });
}

function buildTargetUrl(
  origin: URL,
  mountPath: string,
  segments: string[],
  search: string
): URL {
  const target = new URL(origin.origin);
  const encodedSegments = segments.map((segment) => {
    if (
      !segment ||
      segment === "." ||
      segment === ".." ||
      segment.includes("/") ||
      segment.includes("\\")
    ) {
      throw new Error("Invalid backend proxy path.");
    }

    return encodeURIComponent(segment);
  });

  target.pathname =
    encodedSegments.length > 0
      ? `${mountPath}/${encodedSegments.join("/")}`
      : mountPath;
  target.search = search;

  return target;
}

function buildUpstreamHeaders(request: NextRequest): Headers {
  const headers = new Headers();

  request.headers.forEach((value, key) => {
    if (!REQUEST_HEADERS_NOT_FORWARDED.has(key.toLowerCase())) {
      headers.append(key, value);
    }
  });

  const requestUrl = new URL(request.url);
  const incomingHost = request.headers.get("host")?.trim();
  const incomingProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();
  const forwardedHost = incomingHost || requestUrl.host;
  const forwardedProto =
    incomingProto === "http" || incomingProto === "https"
      ? incomingProto
      : requestUrl.protocol.replace(/:$/, "");

  headers.set("accept-encoding", "identity");
  headers.set("x-forwarded-host", forwardedHost);
  headers.set("x-forwarded-proto", forwardedProto);

  return headers;
}

function buildDownstreamHeaders(
  upstreamHeaders: Headers,
  shouldPreventCaching: boolean
): Headers {
  const headers = new Headers();

  upstreamHeaders.forEach((value, key) => {
    if (!RESPONSE_HEADERS_NOT_FORWARDED.has(key.toLowerCase())) {
      headers.append(key, value);
    }
  });

  for (const setCookie of upstreamHeaders.getSetCookie()) {
    headers.append("set-cookie", setCookie);
  }

  if (shouldPreventCaching) {
    headers.set("cache-control", "no-store");
  }

  return headers;
}

/**
 * Proxies a browser request to the fixed backend origin configured by
 * BACKEND_ORIGIN. The browser only ever communicates with the frontend origin.
 */
export async function proxyBackendRequest(
  request: NextRequest,
  options: BackendProxyOptions
): Promise<Response> {
  if (
    options.excludedPathPrefixes &&
    matchesExcludedPath(options.segments, options.excludedPathPrefixes)
  ) {
    return createErrorResponse(404, "Not found.");
  }

  let origin: URL;

  try {
    origin = getBackendOrigin();
  } catch {
    return createErrorResponse(500, "Backend proxy is not configured.");
  }

  let target: URL;

  try {
    target = buildTargetUrl(
      origin,
      options.mountPath,
      options.segments,
      request.nextUrl.search
    );
  } catch {
    return createErrorResponse(400, "Invalid request path.");
  }

  const method = request.method.toUpperCase();
  const headers = buildUpstreamHeaders(request);
  let body: ArrayBuffer | undefined;

  if (method !== "GET" && method !== "HEAD") {
    try {
      body = await request.arrayBuffer();
    } catch {
      return createErrorResponse(400, "Unable to read request body.");
    }
  }

  let upstream: Response;

  try {
    upstream = await fetch(target, {
      method,
      headers,
      body,
      cache: "no-store",
      redirect: "manual",
      signal: request.signal,
    });
  } catch {
    return createErrorResponse(502, "Unable to reach backend service.");
  }

  const shouldPreventCaching =
    options.mountPath === "/api/auth" ||
    request.headers.has("cookie") ||
    request.headers.has("authorization") ||
    upstream.headers.has("set-cookie");

  const responseHeaders = buildDownstreamHeaders(
    upstream.headers,
    shouldPreventCaching
  );

  const mustNotHaveBody =
    method === "HEAD" ||
    upstream.status === 204 ||
    upstream.status === 205 ||
    upstream.status === 304;

  return new Response(mustNotHaveBody ? null : upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  });
}
