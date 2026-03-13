import { useQuery } from '@tanstack/react-query';
import { apiFetch, apiJson } from '@/lib/api';

export interface CabinClassOption {
  value: string;
  label: string;
}

export interface TripRequestOptions {
  cabin_classes: CabinClassOption[];
  trip_types: { value: string; label: string }[];
}

export function useTripRequestOptions() {
  return useQuery({
    queryKey: ['trip-requests-options'],
    queryFn: async () => {
      const res = await apiFetch('/trip-requests/options');
      if (!res.ok) throw new Error('Erro ao carregar opções');
      return apiJson<TripRequestOptions>(res);
    },
  });
}
