"use client";

import { authClient } from "./auth-client";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

let cachedToken: string | null = null;
let tokenFetchedAt = 0;
const TOKEN_TTL_MS = 10 * 60 * 1000;

export function clearCachedJwt() {
  cachedToken = null;
  tokenFetchedAt = 0;
}

async function getBearerToken(forceRefresh = false): Promise<string | null> {
  if (
    !forceRefresh &&
    cachedToken &&
    Date.now() - tokenFetchedAt < TOKEN_TTL_MS
  ) {
    return cachedToken;
  }

  try {
    const res = await authClient.token();
    if (res.data?.token) {
      cachedToken = res.data.token;
      tokenFetchedAt = Date.now();
      return cachedToken;
    }
  } catch {
    // Unauthenticated or token retrieval failed
  }
  return null;
}

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status = 400, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit & { auth?: boolean } = {}
): Promise<T> {
  const { auth = false, headers: customHeaders, ...rest } = options;

  const headers = new Headers(customHeaders);
  if (!headers.has("Content-Type") && !(rest.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (auth) {
    const token = await getBearerToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  let response = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers,
  });

  if (auth && response.status === 401) {
    const freshToken = await getBearerToken(true);
    if (freshToken) {
      headers.set("Authorization", `Bearer ${freshToken}`);
      response = await fetch(`${API_BASE}${path}`, {
        ...rest,
        headers,
      });
    }
  }

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(
      payload?.message || `Request failed with status ${response.status}`,
      response.status,
      payload?.details
    );
  }

  return payload as T;
}
