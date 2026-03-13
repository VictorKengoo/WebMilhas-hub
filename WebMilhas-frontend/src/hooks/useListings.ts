import { useQuery } from '@tanstack/react-query';
import { apiFetch, apiJson } from '@/lib/api';

export type ListingWithSeller = Record<string, unknown> & {
  seller: Record<string, unknown>;
};

export const useListings = (filters?: {
  status?: string;
  listingType?: string;
  sellerId?: string;
  sortBy?: string;
}) => {
  return useQuery({
    queryKey: ['listings', filters],
    queryFn: async () => {
      const params: Record<string, string | undefined> = {};
      if (filters?.status) params.status = filters.status;
      if (filters?.listingType) params.listing_type = filters.listingType;
      if (filters?.sellerId) params.seller_id = filters.sellerId;
      if (filters?.sortBy) params.sort_by = filters.sortBy;
      const res = await apiFetch('/listings', { params });
      if (!res.ok) throw new Error(await res.text());
      const data = await apiJson<ListingWithSeller[]>(res);
      return data ?? [];
    },
    staleTime: 60_000,
  });
};

export const useListing = (id: string) => {
  return useQuery({
    queryKey: ['listing', id],
    queryFn: async () => {
      const res = await apiFetch(`/listings/${id}`);
      if (!res.ok) throw new Error(await res.text());
      return apiJson<ListingWithSeller | null>(res);
    },
    enabled: !!id,
    staleTime: 60_000,
  });
};

export const useSellerListings = (sellerId: string) => {
  return useQuery({
    queryKey: ['seller-listings', sellerId],
    queryFn: async () => {
      const res = await apiFetch(`/listings/seller/${sellerId}`);
      if (!res.ok) throw new Error(await res.text());
      const data = await apiJson<ListingWithSeller[]>(res);
      return data ?? [];
    },
    enabled: !!sellerId,
    staleTime: 60_000,
  });
};
