import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { z } from 'zod';

// Validation schemas
const baseTrechoSchema = z.object({
  listing_type: z.literal('trecho'),
  title: z.string().max(200, 'Título deve ter no máximo 200 caracteres').optional().default(''),
  description: z.string().max(2000, 'Descrição deve ter no máximo 2000 caracteres').optional().nullable(),
  price_total: z.number().positive('Preço deve ser maior que zero'),
  airline: z.string().min(1, 'Selecione uma companhia aérea'),
  cabin_class: z.enum(['economy', 'premium_economy', 'business', 'first']),
  origin_code: z.string().min(3, 'Origem é obrigatória').max(10),
  origin_name: z.string().min(1, 'Origem é obrigatória').max(100),
  destination_code: z.string().min(3, 'Destino é obrigatório').max(10),
  destination_name: z.string().min(1, 'Destino é obrigatório').max(100),
  departure_date: z.string().min(1, 'Data de ida é obrigatória').refine((date) => {
    if (!date) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(date) >= today;
  }, 'Data de ida deve ser hoje ou no futuro'),
  return_date: z.string().optional().nullable(),
  is_round_trip: z.boolean(),
  passengers: z.number().int().min(1, 'Mínimo 1 passageiro').max(9, 'Máximo 9 passageiros'),
});

// Add cross-field validation for round trip dates
export const trechoListingSchema = baseTrechoSchema.refine(
  (data) => {
    if (data.is_round_trip && data.return_date) {
      return new Date(data.return_date) > new Date(data.departure_date);
    }
    return true;
  },
  {
    message: 'Data de volta deve ser posterior à data de ida',
    path: ['return_date'],
  }
);

export const milhasListingSchema = z.object({
  listing_type: z.literal('milhas'),
  title: z.string().max(200, 'Título deve ter no máximo 200 caracteres').optional().default(''),
  description: z.string().max(2000, 'Descrição deve ter no máximo 2000 caracteres').optional().nullable(),
  price_total: z.number().positive('Preço deve ser maior que zero'),
  airline: z.string().min(1, 'Selecione um programa de milhas'),
  mileage_quantity: z.number().int().positive('Quantidade de milhas deve ser maior que zero'),
});

export type TrechoListingInput = z.infer<typeof trechoListingSchema>;
export type MilhasListingInput = z.infer<typeof milhasListingSchema>;

// Sanitize text input to prevent XSS
// Note: React's JSX automatically escapes text content, so we only need to strip HTML tags
const sanitizeText = (text: string | null | undefined): string | null => {
  if (!text) return null;
  // Remove HTML tags and trim whitespace - JSX handles escaping
  return text.replace(/<[^>]*>/g, '').trim();
};

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

export const useCreateTrechoListing = (onSuccessCallback?: (listingId: string) => void) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: TrechoListingInput) => {
      // Validação básica no cliente para feedback rápido
      trechoListingSchema.parse(input);

      const response = await fetch(`${API_BASE_URL}/listings/trecho`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(input),
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        const message = errorBody?.message || 'Erro ao criar anúncio';
        throw new Error(message);
      }

      const data = await response.json();
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['listings'] });
      queryClient.invalidateQueries({ queryKey: ['seller-listings'] });
      if (onSuccessCallback && data?.id) {
        onSuccessCallback(data.id);
      }
    },
    onError: (error: Error) => {
      toast({
        title: 'Erro ao criar anúncio',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
};

export const useCreateMilhasListing = (onSuccessCallback?: (listingId: string) => void) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: MilhasListingInput) => {
      // Validação básica no cliente para feedback rápido
      milhasListingSchema.parse(input);

      const response = await fetch(`${API_BASE_URL}/listings/milhas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(input),
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        const message = errorBody?.message || 'Erro ao criar anúncio';
        throw new Error(message);
      }

      const data = await response.json();
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['listings'] });
      queryClient.invalidateQueries({ queryKey: ['seller-listings'] });
      if (onSuccessCallback && data?.id) {
        onSuccessCallback(data.id);
      }
    },
    onError: (error: Error) => {
      toast({
        title: 'Erro ao criar anúncio',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
};
