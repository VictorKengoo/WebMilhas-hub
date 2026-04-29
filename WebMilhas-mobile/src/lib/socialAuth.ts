import { apiFetch, apiJson, setStoredToken } from "./api";
import * as WebBrowser from "expo-web-browser";
import { makeRedirectUri } from "expo-auth-session";

WebBrowser.maybeCompleteAuthSession();

export const GOOGLE_WEB = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || "";
export const FACEBOOK_APP_ID = process.env.EXPO_PUBLIC_FACEBOOK_APP_ID || "";

export async function sendGoogleToBackend(
  idToken: string,
  preferredMode?: "buyer" | "seller"
): Promise<{ token: string } | { error: string }> {
  const res = await apiFetch("/auth/oauth/google", {
    method: "POST",
    body: JSON.stringify({ idToken, preferredMode: preferredMode || "buyer" }),
  });
  const data = await apiJson<{ token?: string; message?: string }>(res);
  if (!res.ok || !data.token) return { error: data.message || "Google falhou" };
  await setStoredToken(data.token);
  return { token: data.token };
}

export async function facebookLogin(preferredMode?: "buyer" | "seller"): Promise<{ error?: string }> {
  if (!FACEBOOK_APP_ID) return { error: "Configure EXPO_PUBLIC_FACEBOOK_APP_ID" };
  const redirectUri = makeRedirectUri({ scheme: "webmilhas", path: "redirect" });
  const authUrl =
    `https://www.facebook.com/v18.0/dialog/oauth?client_id=${FACEBOOK_APP_ID}` +
    `&redirect_uri=${encodeURIComponent(redirectUri)}` +
    `&response_type=token&scope=email,public_profile`;
  const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUri);
  if (result.type !== "success" || !result.url) return { error: "Cancelado" };
  const hash = result.url.split("#")[1] || "";
  const params = new URLSearchParams(hash);
  const accessToken = params.get("access_token");
  if (!accessToken) return { error: "Facebook sem token" };
  const res = await apiFetch("/auth/oauth/facebook", {
    method: "POST",
    body: JSON.stringify({ accessToken, preferredMode: preferredMode || "buyer" }),
  });
  const data = await apiJson<{ token?: string; message?: string }>(res);
  if (!res.ok || !data.token) return { error: data.message || "Facebook falhou" };
  await setStoredToken(data.token);
  return {};
}

export async function appleLogin(
  identityToken: string,
  fullName?: string | null,
  preferredMode?: "buyer" | "seller"
): Promise<{ error?: string }> {
  const res = await apiFetch("/auth/oauth/apple", {
    method: "POST",
    body: JSON.stringify({
      identityToken,
      fullName: fullName || undefined,
      preferredMode: preferredMode || "buyer",
    }),
  });
  const data = await apiJson<{ token?: string; message?: string }>(res);
  if (!res.ok || !data.token) return { error: data.message || "Apple falhou" };
  await setStoredToken(data.token);
  return {};
}
