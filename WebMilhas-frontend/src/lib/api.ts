/**
 * API client for the backend. All data flows through the backend;
 * the frontend only displays what the API returns.
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";

export function getApiUrl(): string {
  return API_BASE_URL;
}

/** Get auth for API: backend uses an httpOnly cookie (session). No bearer token needed. */
async function getAccessToken(): Promise<string | null> {
  return null;
}

export interface ApiRequestInit extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
}

/**
 * Fetch from the backend API with credentials and optional Bearer token from Supabase session.
 */
export async function apiFetch(path: string, init: ApiRequestInit = {}): Promise<Response> {
  const { params, ...fetchInit } = init;
  let url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
  if (params) {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined) search.set(k, String(v));
    });
    const q = search.toString();
    if (q) url += (url.includes("?") ? "&" : "?") + q;
  }
  const token = await getAccessToken();
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (!headers.has("Content-Type") && (init.body && typeof init.body === "string")) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(url, {
    ...fetchInit,
    credentials: "include",
    headers,
  });
}

/** Parse JSON or return null. */
export async function apiJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  if (!text) return undefined as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    return undefined as T;
  }
}
