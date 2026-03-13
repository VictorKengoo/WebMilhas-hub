import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch, apiJson } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { toast } from 'sonner';

export interface Order {
  id: string;
  bid_id: string;
  trip_request_id: string;
  buyer_id: string;
  seller_id: string;
  total_price: number;
  platform_fee: number;
  status: string;
  booking_code: string | null;
  ticket_pdf_url: string | null;
  paid_at: string;
  issued_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  trip_request?: Record<string, unknown>;
  buyer?: Record<string, unknown>;
  seller?: Record<string, unknown>;
}

export const useMyOrders = (role: 'buyer' | 'seller') => {
  const { user } = useAuthStore();
  return useQuery({
    queryKey: ['orders', role, user?.id],
    queryFn: async () => {
      const res = await apiFetch('/orders/my', { params: { role } });
      if (!res.ok) throw new Error(await res.text());
      const data = await apiJson<Order[]>(res);
      return data ?? [];
    },
    enabled: !!user?.id,
  });
};

export const useOrder = (id: string) => {
  return useQuery({
    queryKey: ['order', id],
    queryFn: async () => {
      const res = await apiFetch(`/orders/${id}`);
      if (!res.ok) throw new Error(await res.text());
      return apiJson<Order | null>(res);
    },
    enabled: !!id,
  });
};

export const useUpdateOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      orderId,
      updates,
    }: {
      orderId: string;
      updates: {
        booking_code?: string;
        ticket_pdf_url?: string;
        status?: string;
        issued_at?: string;
        completed_at?: string;
      };
    }) => {
      const res = await apiFetch(`/orders/${orderId}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
      if (!res.ok) {
        const err = await apiJson<{ message?: string }>(res);
        throw new Error(err?.message ?? 'Erro');
      }
      return apiJson<Order>(res);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['order', data.id] });
      toast.success('Pedido atualizado!');
    },
    onError: (error: Error) => {
      toast.error('Erro ao atualizar pedido', { description: error.message });
    },
  });
};
