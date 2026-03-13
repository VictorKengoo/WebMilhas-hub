import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch, apiJson } from '@/lib/api';
import { z } from 'zod';

export type ReviewWithReviewer = Record<string, unknown> & {
  reviewer: Record<string, unknown>;
};

const reviewSchema = z.object({
  listing_id: z.string().uuid(),
  reviewed_user_id: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(1000).optional(),
});

export const useUserReviews = (userId: string) => {
  return useQuery({
    queryKey: ['reviews', userId],
    queryFn: async () => {
      const res = await apiFetch(`/reviews/user/${userId}`);
      if (!res.ok) throw new Error(await res.text());
      const data = await apiJson<ReviewWithReviewer[]>(res);
      return data ?? [];
    },
    enabled: !!userId,
    staleTime: 60_000,
  });
};

export const useCreateReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (review: {
      listing_id: string;
      reviewed_user_id: string;
      rating: number;
      comment?: string;
    }) => {
      reviewSchema.parse(review);
      const res = await apiFetch('/reviews', {
        method: 'POST',
        body: JSON.stringify(review),
      });
      if (!res.ok) {
        const err = await apiJson<{ message?: string }>(res);
        throw new Error(err?.message ?? 'Erro ao enviar avaliação');
      }
      return apiJson<ReviewWithReviewer>(res);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['reviews', variables.reviewed_user_id] });
      queryClient.invalidateQueries({ queryKey: ['profile', variables.reviewed_user_id] });
    },
  });
};
