import { useQuery } from '@tanstack/react-query';
import {
  searchAirportsApi,
  searchAirlinesApi,
  getAirportByCodeApi,
  getPopularAirportsApi,
  type Airport,
} from '@/services/airportsApi';

/** Search airports by query; returns airport codes for filtering. */
export function useAirportCodes(query: string | null) {
  const q = query?.trim() ?? '';
  const { data } = useQuery({
    queryKey: ['airports-search', q],
    queryFn: () => searchAirportsApi(q, 50),
    enabled: q.length >= 1,
  });
  return (data ?? []).map((a) => a.code);
}

/** Search airlines by query; returns airline names for filtering. */
export function useAirlineNames(query: string | null) {
  const q = query?.trim() ?? '';
  const { data } = useQuery({
    queryKey: ['airlines-search', q],
    queryFn: () => searchAirlinesApi(q, 50),
    enabled: q.length >= 1,
  });
  return data ?? [];
}

/** Get single airport by code (e.g. for display). */
export function useAirportByCode(code: string | null) {
  const { data } = useQuery({
    queryKey: ['airport', code ?? ''],
    queryFn: () => getAirportByCodeApi(code!),
    enabled: !!code?.trim(),
  });
  return data ?? null;
}

/** Popular airports for quick picks. */
export function usePopularAirports() {
  const { data } = useQuery({
    queryKey: ['airports-popular'],
    queryFn: getPopularAirportsApi,
  });
  return data ?? [];
}

/** Search airports (full objects) for dropdown/list. */
export function useAirportsSearch(query: string, limit = 8) {
  const q = query.trim();
  const { data, isLoading } = useQuery({
    queryKey: ['airports-search-list', q, limit],
    queryFn: () => searchAirportsApi(q, limit),
    enabled: q.length >= 1,
  });
  return { airports: (data ?? []) as Airport[], isLoading };
}
