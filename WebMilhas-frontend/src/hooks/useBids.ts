import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch, apiJson } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { toast } from 'sonner';

export interface Bid {
  id: string;
  trip_request_id: string;
  seller_id: string;
  mileage_quantity: number;
  price_per_thousand: number;
  total_price: number;
  platform_fee: number;
  status: string;
  ttl_hours: number;
  expires_at: string;
  is_expired?: boolean;
  time_left_seconds?: number;
  created_at: string;
  seller?: {
    id: string;
    display_name: string | null;
    full_name: string | null;
    avatar_url: string | null;
    reputation_score: number | null;
    total_reviews: number | null;
    total_sales: number | null;
  };
}

export interface BidPreview {
  seller_total: number;
  platform_fee: number;
  buyer_total: number;
  platform_fee_rate: number;
  effective_milleiro_for_buyer: number;
}

export const useBidPreview = (mileageQuantity: number, pricePerThousand: number) => {
  return useQuery({
    queryKey: ['bids-preview', mileageQuantity, pricePerThousand],
    queryFn: async () => {
      const res = await apiFetch(
        `/bids/preview?mileage_quantity=${mileageQuantity}&price_per_thousand=${pricePerThousand}`
      );
      if (!res.ok) throw new Error('Erro ao calcular preview');
      const data = await apiJson<BidPreview>(res);
      return data;
    },
    enabled: mileageQuantity > 0 && pricePerThousand > 0,
  });
};

export const useBidsForRequest = (tripRequestId: string) => {
  return useQuery({
    queryKey: ['bids', tripRequestId],
    queryFn: async () => {
      const res = await apiFetch(`/bids/request/${tripRequestId}`);
      if (!res.ok) throw new Error(await res.text());
      const data = await apiJson<Bid[]>(res);
      return data ?? [];
    },
    enabled: !!tripRequestId,
  });
};

export const useMyBids = () => {
  const { user } = useAuthStore();
  return useQuery({
    queryKey: ['my-bids', user?.id],
    queryFn: async () => {
      const res = await apiFetch('/bids/my');
      if (!res.ok) throw new Error(await res.text());
      return apiJson<unknown[]>(res);
    },
    enabled: !!user?.id,
  });
};

export const useCreateBid = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: async (input: {
      trip_request_id: string;
      mileage_quantity: number;
      price_per_thousand: number;
      total_price: number;
      ttl_hours: number;
    }) => {
      const res = await apiFetch('/bids', {
        method: 'POST',
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        const err = await apiJson<{ message?: string }>(res);
        throw new Error(err?.message ?? 'Erro ao enviar lance');
      }
      return apiJson<Bid>(res);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['bids', variables.trip_request_id] });
      queryClient.invalidateQueries({ queryKey: ['my-bids'] });
      queryClient.invalidateQueries({ queryKey: ['open-trip-requests'] });
      toast.success('Lance enviado com sucesso!');
    },
    onError: (error: Error) => {
      toast.error('Erro ao enviar lance', { description: error.message });
    },
  });
};

export const useAcceptBid = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: async (bid: Bid) => {
      const res = await apiFetch('/bids/accept', {
        method: 'POST',
        body: JSON.stringify({ bidId: bid.id }),
      });
      if (!res.ok) {
        const err = await apiJson<{ message?: string }>(res);
        throw new Error(err?.message ?? 'Erro ao aceitar');
      }
      return apiJson<unknown>(res);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bids'] });
      queryClient.invalidateQueries({ queryKey: ['my-trip-requests'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      toast.success('Oferta aceita! Prossiga com o pagamento.');
    },
    onError: (error: Error) => {
      toast.error('Erro ao aceitar oferta', { description: error.message });
    },
  });
};
