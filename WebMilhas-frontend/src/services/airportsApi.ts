/**
 * Airports and airlines API — all data from backend (no mock).
 */

import { apiFetch, apiJson } from '@/lib/api';

export interface Airport {
  code: string;
  city: string;
  cityAlt?: string[];
  country: string;
}

export async function searchAirportsApi(query: string, limit = 20): Promise<Airport[]> {
  const q = query.trim();
  if (!q) return [];
  const response = await apiFetch(
    `/airports/search?q=${encodeURIComponent(q)}&limit=${limit}`
  );
  if (!response.ok) return [];
  const data = await apiJson<{ airports: Airport[] }>(response);
  return data?.airports ?? [];
}

export async function searchAirlinesApi(query: string, limit = 20): Promise<string[]> {
  const q = query.trim();
  if (!q) return [];
  const response = await apiFetch(
    `/airports/airlines/search?q=${encodeURIComponent(q)}&limit=${limit}`
  );
  if (!response.ok) return [];
  const data = await apiJson<{ airlines: string[] }>(response);
  return data?.airlines ?? [];
}

export async function getAirportByCodeApi(code: string): Promise<Airport | null> {
  if (!code.trim()) return null;
  const response = await apiFetch(
    `/airports/${encodeURIComponent(code.trim())}`
  );
  if (!response.ok) return null;
  const data = await apiJson<Airport>(response);
  return data ?? null;
}

export async function getPopularAirportsApi(): Promise<Airport[]> {
  const response = await apiFetch('/airports/popular');
  if (!response.ok) return [];
  const data = await apiJson<{ airports: Airport[] }>(response);
  return data?.airports ?? [];
}
