// Tipagens globais compartilhadas entre frontend e backend

export interface AuthUserDTO {
  id: string;
  email: string;
}

export interface ListingDTO {
  id: string;
  listing_type: "trecho" | "milhas";
  title: string;
  description: string | null;
  price_total: number;
  airline: string;
}

export type PaymentMethod = "pix" | "credit_card" | "boleto";

export interface PaymentTransactionDTO {
  id: string;
  status: string;
  amount: number;
  payment_method: PaymentMethod;
  created_at: string;
}

