export type PaymentMethod = 'pix' | 'credit_card' | 'boleto';

export interface PaymentCreateParams {
  payment_method: PaymentMethod;
  amount: number;
  description?: string;
  listing_id?: string;
  plan_id?: string;
  card?: {
    number: string;
    holder_name: string;
    exp_month: string;
    exp_year: string;
    cvv: string;
  };
  installments?: number;
}

export interface PaymentTransaction {
  id: string;
  status: string;
  amount: number;
  payment_method: string;
  payment_gateway: string;
  external_id: string | null;
  pix_qr_code_base64: string | null;
  pix_copy_paste: string | null;
  boleto_url: string | null;
  card_last_digits: string | null;
  card_brand: string | null;
  installments: number;
  expires_at: string | null;
  paid_at: string | null;
  created_at: string;
}

export interface PaymentResult {
  success: boolean;
  transaction?: PaymentTransaction;
  payment?: {
    status: string;
    pix_copy_paste?: string;
    pix_qr_code_base64?: string;
    boleto_url?: string;
  };
  error?: string;
}

/**
 * Create a payment via backend API (uses apiFetch for auth cookie)
 */
export async function createPayment(params: PaymentCreateParams): Promise<PaymentResult> {
  try {
    const { apiFetch, apiJson } = await import('@/lib/api');
    const response = await apiFetch('/payments/create', {
      method: 'POST',
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      const message = body?.error || 'Erro ao processar pagamento';
      return { success: false, error: message };
    }

    const data = await apiJson<PaymentResult>(response);
    return data ?? { success: false, error: 'Resposta inválida' };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Erro inesperado ao processar pagamento',
    };
  }
}

/**
 * Check payment status via backend API
 */
export async function checkPaymentStatus(transactionId: string): Promise<PaymentResult> {
  try {
    const { apiFetch, apiJson } = await import('@/lib/api');
    const response = await apiFetch(`/payments/status/${transactionId}`);

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      const message = body?.error || 'Erro ao consultar pagamento';
      return { success: false, error: message };
    }

    const data = await apiJson<PaymentResult>(response);
    return data ?? { success: false, error: 'Resposta inválida' };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Erro inesperado ao consultar pagamento',
    };
  }
}

/**
 * Poll payment status until completed or timeout
 */
export async function pollPaymentStatus(
  transactionId: string,
  onStatusChange: (status: string) => void,
  timeoutMs = 5 * 60 * 1000, // 5 minutes
  intervalMs = 3000
): Promise<string> {
  const startTime = Date.now();

  return new Promise((resolve, reject) => {
    const poll = async () => {
      if (Date.now() - startTime > timeoutMs) {
        reject(new Error('Payment status check timed out'));
        return;
      }

      const result = await checkPaymentStatus(transactionId);
      if (result.success && result.transaction) {
        const status = result.transaction.status;
        onStatusChange(status);

        if (status === 'completed' || status === 'failed' || status === 'cancelled') {
          resolve(status);
          return;
        }
      }

      setTimeout(poll, intervalMs);
    };

    poll();
  });
}

/**
 * Format currency for display
 */
export function formatBRL(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount);
}
