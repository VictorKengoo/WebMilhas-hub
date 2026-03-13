import { useQuery } from '@tanstack/react-query';
import { apiFetch, apiJson } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';

export const useLancesBalance = () => {
  const { user } = useAuthStore();
  return useQuery({
    queryKey: ['lances-balance', user?.id],
    queryFn: async () => {
      if (!user) return 0;
      const res = await apiFetch('/lances/balance');
      if (!res.ok) throw new Error(await res.text());
      return apiJson<number>(res);
    },
    enabled: !!user,
  });
};

export const useLanceHistory = () => {
  const { user } = useAuthStore();
  return useQuery({
    queryKey: ['lance-history', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const res = await apiFetch('/lances/history');
      if (!res.ok) throw new Error(await res.text());
      const data = await apiJson<unknown[]>(res);
      return data ?? [];
    },
    enabled: !!user,
  });
};

export const consumeLance = async (userId: string, description: string, referenceId?: string) => {
  const res = await apiFetch('/lances/consume', {
    method: 'POST',
    body: JSON.stringify({ description, referenceId: referenceId ?? null }),
  });
  if (!res.ok) {
    const msg = await apiJson<{ message?: string }>(res);
    throw new Error(msg?.message ?? 'Erro ao consumir lance');
  }
  return apiJson<boolean>(res);
};

/**
 * Crédito de lances só via POST /payments/create (valor + package_id/plan_id validados no servidor).
 * Uso interno/webhook: POST /lances/add com header X-Lances-Admin-Secret (LANCES_ADMIN_SECRET).
 */
export const addLances = async (_userId: string, _amount: number, _description: string) => {
  throw new Error('Use pagamentos (/payments/create) para comprar lances.');
};
