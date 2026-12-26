import { authClient } from "@/lib/auth-client";
import type { ApiResponse } from "@/types";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

async function getBearerToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  try {
    const res = await authClient.token();
    if (res?.data?.token) {
      return res.data.token;
    }
    return null;
  } catch {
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
