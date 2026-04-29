import AsyncStorage from "@react-native-async-storage/async-storage";

const TOKEN_KEY = "webmilhas_session_token";
const MODE_KEY = "webmilhas_preferred_mode";

export function getApiBase(): string {
  const url = process.env.EXPO_PUBLIC_API_BASE || "http://localhost:4000/api";
  return url.replace(/\/$/, "");
}

export async function getStoredToken(): Promise<string | null> {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function setStoredToken(token: string | null): Promise<void> {
  if (token) await AsyncStorage.setItem(TOKEN_KEY, token);
  else await AsyncStorage.removeItem(TOKEN_KEY);
}

export async function getAppMode(): Promise<"buyer" | "seller"> {
  const m = await AsyncStorage.getItem(MODE_KEY);
  return m === "seller" ? "seller" : "buyer";
}

export async function setAppMode(mode: "buyer" | "seller"): Promise<void> {
  await AsyncStorage.setItem(MODE_KEY, mode);
}

export async function apiFetch(
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const base = getApiBase();
  const url = `${base}${path.startsWith("/") ? path : `/${path}`}`;
  const headers = new Headers(init.headers);
  const token = await getStoredToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (
    init.body &&
    typeof init.body === "string" &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(url, { ...init, headers });
}

export async function apiJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  if (!text) return undefined as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    return undefined as T;
  }
}
