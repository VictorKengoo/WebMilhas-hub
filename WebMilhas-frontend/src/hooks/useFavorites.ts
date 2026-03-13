import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch, apiJson } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { useUserDataStore } from '@/stores/userDataStore';

type ListingWithSeller = Record<string, unknown> & {
  seller: Record<string, unknown> | null;
};

export type FavoriteWithListing = Record<string, unknown> & {
  listing: ListingWithSeller;
};

export const useUserFavorites = () => {
  const { user } = useAuthStore();
  const { favorites: storeFavorites } = useUserDataStore();

  return useQuery({
    queryKey: ['favorites', user?.id],
    queryFn: async () => {
      const res = await apiFetch('/favorites');
      if (!res.ok) throw new Error(await res.text());
      const data = await apiJson<FavoriteWithListing[]>(res);
      return data ?? [];
    },
    enabled: !!user,
    staleTime: 60_000,
    initialData: storeFavorites.length > 0 ? (storeFavorites as FavoriteWithListing[]) : undefined,
    initialDataUpdatedAt: storeFavorites.length > 0 ? Date.now() : undefined,
  });
};

export const useFavoriteStatus = (listingId: string) => {
  const { user } = useAuthStore();
  const { isFavorited: isStoreFavorited } = useUserDataStore();
  const storeResult = isStoreFavorited(listingId);

  return useQuery({
    queryKey: ['favorite-status', listingId, user?.id],
    queryFn: async () => {
      if (!user) return false;
      const res = await apiFetch(`/favorites/status/${listingId}`);
      if (!res.ok) throw new Error(await res.text());
      return apiJson<boolean>(res);
    },
    enabled: !!user && !!listingId,
    staleTime: 60_000,
    initialData: storeResult,
    initialDataUpdatedAt: Date.now(),
  });
};

export const useToggleFavorite = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: async ({ listingId, isFavorited }: { listingId: string; isFavorited: boolean }) => {
      if (!user) throw new Error('Not authenticated');
      const res = await apiFetch('/favorites/toggle', {
        method: 'POST',
        body: JSON.stringify({ listingId, isFavorited }),
      });
      if (!res.ok) {
        const err = await apiJson<{ message?: string }>(res);
        throw new Error(err?.message ?? 'Erro');
      }
      return apiJson<{ action: 'added' | 'removed' }>(res);
    },
    onMutate: async ({ listingId, isFavorited }) => {
      await queryClient.cancelQueries({ queryKey: ['favorite-status', listingId] });
      const previous = queryClient.getQueryData(['favorite-status', listingId, user?.id]);
      queryClient.setQueryData(['favorite-status', listingId, user?.id], !isFavorited);
      return { previous, listingId };
    },
    onError: (_err, _vars, context) => {
      if (context) {
        queryClient.setQueryData(
          ['favorite-status', context.listingId, user?.id],
          context.previous
        );
      }
    },
    onSettled: (_, __, variables) => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
      queryClient.invalidateQueries({ queryKey: ['favorite-status', variables.listingId] });
    },
  });
};
