import { useQuery } from '@tanstack/react-query';
import { apiFetch, apiJson } from '@/lib/api';

export type Profile = Record<string, unknown>;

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
