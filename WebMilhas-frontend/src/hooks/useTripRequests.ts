import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch, apiJson } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { toast } from 'sonner';

export interface TripRequest {
  id: string;
  buyer_id: string;
  origin_code: string;
  origin_name: string;
  destination_code: string;
  destination_name: string;
  departure_date: string;
  return_date: string | null;
  is_round_trip: boolean;
  passengers: number;
  cabin_class: string;
  trip_type: string;
  notes: string | null;
  status: string;
  bids_count: number;
  created_at: string;
  updated_at: string;
  expires_at: string;
  buyer?: {
    id: string;
    display_name: string | null;
    full_name: string | null;
    avatar_url: string | null;
    reputation_score: number | null;
  };
}

export const useMyTripRequests = () => {
  const { user } = useAuthStore();
  return useQuery({
    queryKey: ['my-trip-requests', user?.id],
    queryFn: async () => {
      const res = await apiFetch('/trip-requests/my');
      if (!res.ok) throw new Error(await res.text());
      const data = await apiJson<TripRequest[]>(res);
      return data ?? [];
    },
    enabled: !!user?.id,
  });
};

export const useOpenTripRequests = () => {
  return useQuery({
    queryKey: ['open-trip-requests'],
    queryFn: async () => {
      const res = await apiFetch('/trip-requests/open');
      if (!res.ok) throw new Error(await res.text());
      const data = await apiJson<TripRequest[]>(res);
      return data ?? [];
    },
  });
};

export const useTripRequest = (id: string) => {
  return useQuery({
    queryKey: ['trip-request', id],
    queryFn: async () => {
      const res = await apiFetch(`/trip-requests/${id}`);
      if (!res.ok) throw new Error(await res.text());
      return apiJson<TripRequest | null>(res);
    },
    enabled: !!id,
  });
};

export const useCreateTripRequest = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: async (input: {
      origin_code: string;
      origin_name: string;
      destination_code: string;
      destination_name: string;
      departure_date: string;
      return_date?: string;
      is_round_trip: boolean;
      passengers: number;
      cabin_class?: string;
      trip_type?: string;
      notes?: string;
    }) => {
      const res = await apiFetch('/trip-requests', {
        method: 'POST',
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        const err = await apiJson<{ message?: string }>(res);
        throw new Error(err?.message ?? 'Erro ao criar');
      }
      return apiJson<TripRequest>(res);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-trip-requests'] });
      queryClient.invalidateQueries({ queryKey: ['open-trip-requests'] });
      toast.success('Solicitação criada com sucesso!');
    },
    onError: (error: Error) => {
      toast.error('Erro ao criar solicitação', { description: error.message });
    },
  });
};

export const useDeleteTripRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const res = await apiFetch(`/trip-requests/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const err = await apiJson<{ message?: string }>(res);
        throw new Error(err?.message ?? 'Erro ao excluir');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-trip-requests'] });
      queryClient.invalidateQueries({ queryKey: ['open-trip-requests'] });
      toast.success('Solicitação excluída');
    },
    onError: (error: Error) => {
      toast.error('Erro ao excluir', { description: error.message });
    },
  });
};

export const useUpdateTripRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      ...input
    }: {
      id: string;
      origin_code?: string;
      origin_name?: string;
      destination_code?: string;
      destination_name?: string;
      departure_date?: string;
      return_date?: string | null;
      is_round_trip?: boolean;
      passengers?: number;
      cabin_class?: string;
      notes?: string;
    }) => {
      const res = await apiFetch(`/trip-requests/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        const err = await apiJson<{ message?: string }>(res);
        throw new Error(err?.message ?? 'Erro ao atualizar');
      }
      return apiJson<TripRequest>(res);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['my-trip-requests'] });
      queryClient.invalidateQueries({ queryKey: ['trip-request', data.id] });
      queryClient.invalidateQueries({ queryKey: ['open-trip-requests'] });
      toast.success('Solicitação atualizada');
    },
    onError: (error: Error) => {
      toast.error('Erro ao atualizar', { description: error.message });
    },
  });
};
