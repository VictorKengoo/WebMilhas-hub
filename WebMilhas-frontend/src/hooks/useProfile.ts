import { useQuery } from '@tanstack/react-query';
import { apiFetch, apiJson } from '@/lib/api';

export type Profile = Record<string, unknown>;
export type SellerSummary = Profile & {
  id: string;
  full_name: string | null;
  display_name: string | null;
  avatar_url: string | null;
  reputation_score: number;
  total_reviews: number;
  total_sales: number;
  active_listings_count: number;
};

export const useProfile = (id: string) => {
  return useQuery({
    queryKey: ['profile', id],
    queryFn: async () => {
      const res = await apiFetch(`/profile/${id}`);
      if (!res.ok) throw new Error(await res.text());
      return apiJson<Profile | null>(res);
    },
    enabled: !!id,
    staleTime: 60_000,
  });
};

export const useSellers = (sort: "rating" | "sales" | "reviews" | "active" = "rating") => {
  return useQuery({
    queryKey: ["sellers", sort],
    queryFn: async () => {
      const res = await apiFetch(`/profile/sellers?sort=${sort}`);
      if (!res.ok) throw new Error(await res.text());
      const data = await apiJson<SellerSummary[]>(res);
      return data ?? [];
    },
    staleTime: 60_000,
  });
};
