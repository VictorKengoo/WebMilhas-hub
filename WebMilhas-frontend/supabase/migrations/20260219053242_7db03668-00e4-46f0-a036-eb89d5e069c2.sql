
-- Add paywall columns to profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS subscription_plan text NOT NULL DEFAULT 'free',
ADD COLUMN IF NOT EXISTS credits integer NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS has_used_free_ad boolean NOT NULL DEFAULT false;

-- Create payment_transactions table for payment history
CREATE TABLE public.payment_transactions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  listing_id uuid REFERENCES public.listings(id),
  amount numeric NOT NULL,
  payment_method text NOT NULL DEFAULT 'simulated',
  status text NOT NULL DEFAULT 'pending',
  description text,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.payment_transactions ENABLE ROW LEVEL SECURITY;

-- Users can view their own payment transactions
CREATE POLICY "Users can view their own payment transactions"
ON public.payment_transactions
FOR SELECT
USING (auth.uid() = user_id);

-- Only backend (service role) can insert payment transactions
CREATE POLICY "Service role can insert payment transactions"
ON public.payment_transactions
FOR INSERT
WITH CHECK (true);

-- Create index for faster lookups
CREATE INDEX idx_payment_transactions_user_id ON public.payment_transactions(user_id);
CREATE INDEX idx_payment_transactions_listing_id ON public.payment_transactions(listing_id);

-- Create function to count monthly listings for subscription check
CREATE OR REPLACE FUNCTION public.count_user_monthly_listings(p_user_id uuid)
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(*)::integer
  FROM public.listings
  WHERE seller_id = p_user_id
    AND created_at >= date_trunc('month', now())
    AND created_at < date_trunc('month', now()) + interval '1 month';
$$;
