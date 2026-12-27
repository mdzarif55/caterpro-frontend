import { authClient } from "@/lib/auth-client";
import type { ApiResponse } from "@/types";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

let cachedToken: string | null = null;
let cachedTokenExpiry = 0;

export function clearCachedToken(): void {
  cachedToken = null;
  cachedTokenExpiry = 0;
}

async function getBearerToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;

  // Reuse cached JWT for 45s to avoid hammering /api/auth/token on parallel dashboard calls
  if (cachedToken && Date.now() < cachedTokenExpiry) {
    return cachedToken;
  }

  try {
    // 1. Direct same-origin fetch guarantees session cookies are included
    const res = await fetch("/api/auth/token", {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    if (res.ok) {
      const data = (await res.json()) as { token?: string };
      if (data?.token) {
        cachedToken = data.token;
        cachedTokenExpiry = Date.now() + 45_000;
        return data.token;
      }
    } else {
      const errBody = await res.text().catch(() => "");
      console.error("[CaterPro API] /api/auth/token failed:", res.status, errBody);
    }

    // 2. Fallback to BetterAuth client helper
    const clientRes = await authClient.token();
    if (clientRes?.data?.token) {
      cachedToken = clientRes.data.token;
      cachedTokenExpiry = Date.now() + 45_000;
      return clientRes.data.token;
    }

    return null;
  } catch (err) {
    console.error("[CaterPro API] Failed to obtain JWT token:", err);
    return null;
  }
}

export class ApiClientError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code = "API_ERROR") {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {}
): Promise<ApiResponse<T>> {
  const { auth = false, headers, ...rest } = options;
  const finalHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    ...(headers as Record<string, string>),
  };

  if (auth) {
    const token = await getBearerToken();
    if (token) {
      finalHeaders.Authorization = `Bearer ${token}`;
    }
  }

  const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
  const response = await fetch(url, {
    ...rest,
    headers: finalHeaders,
    cache: "no-store",
  });

  const payload = (await response.json().catch(() => null)) as ApiResponse<T> | null;

  if (!response.ok || !payload?.success) {
    if (response.status === 401 && auth) {
      clearCachedToken();
    }
    throw new ApiClientError(
      payload?.error?.message || `Request failed (${response.status})`,
      response.status,
      payload?.error?.code || "REQUEST_FAILED"
    );
  }

  return payload;
}

// Convenience wrapper for Server Components (public data only)
export async function serverFetch<T>(path: string, revalidate = 30): Promise<T | null> {
  try {
    const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
    const res = await fetch(url, {
      next: { revalidate },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as ApiResponse<T>;
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}
