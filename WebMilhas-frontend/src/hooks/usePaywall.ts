const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

export interface PaywallResult {
  allowed: boolean;
  reason: 'free_first_ad' | 'subscription' | 'payment_required';
  fee?: number;
  feeLabel?: string;
}

/**
 * Calculate the publication fee based on mileage quantity
 */
export const calculateFee = (mileageQuantity: number): { amount: number; label: string } => {
  if (mileageQuantity <= 20000) {
    return { amount: 5.90, label: 'Até 20k milhas' };
  } else if (mileageQuantity <= 100000) {
    return { amount: 14.90, label: '20k a 100k milhas' };
  } else {
    return { amount: 29.90, label: 'Acima de 100k milhas' };
  }
};

/**
 * Check paywall rules sequentially and return the result.
 * This runs client-side for UI display, but the actual gating
 * happens via the listing insert + transaction record.
 */
export const checkPaywall = async (
  userId: string,
  mileageQuantity: number
): Promise<PaywallResult> => {
  try {
    const response = await fetch(`${API_BASE_URL}/paywall/check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ userId, mileageQuantity }),
    });

    if (!response.ok) {
      const fee = calculateFee(mileageQuantity);
      return {
        allowed: false,
        reason: 'payment_required',
        fee: fee.amount,
        feeLabel: fee.label,
      };
    }

    const data = await response.json();
    return data as PaywallResult;
  } catch {
    const fee = calculateFee(mileageQuantity);
    return {
      allowed: false,
      reason: 'payment_required',
      fee: fee.amount,
      feeLabel: fee.label,
    };
  }
};

/**
 * Mark the free ad as used
 */
export const markFreeAdUsed = async (userId: string) => {
  await fetch(`${API_BASE_URL}/paywall/mark-free-ad-used`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ userId }),
  });
};

/**
 * Record a simulated payment transaction
 */
export const recordPayment = async (
  userId: string,
  listingId: string,
  amount: number,
  description: string
) => {
  const response = await fetch(`${API_BASE_URL}/paywall/record-payment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ userId, listingId, amount, description }),
  });

  if (!response.ok) {
    return { error: new Error('Erro ao registrar pagamento') };
  }

  return { error: null };
};
