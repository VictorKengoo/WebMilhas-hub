import { useQuery } from '@tanstack/react-query';
import { apiFetch, apiJson } from '@/lib/api';

export interface ListingFilterOptions {
  airlines: string[];
  all_airlines: string[];
  min_price: number;
  max_price: number;
}

export function useListingFilterOptions() {
  return useQuery({
    queryKey: ['listings-filter-options'],
    queryFn: async () => {
      const res = await apiFetch('/listings/filter-options');
      if (!res.ok) throw new Error('Erro ao carregar opções de filtro');
      return apiJson<ListingFilterOptions>(res);
    },
  });
}
