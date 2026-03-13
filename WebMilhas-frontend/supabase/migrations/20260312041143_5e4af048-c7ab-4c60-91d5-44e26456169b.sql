
-- Add lances_balance to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS lances_balance integer NOT NULL DEFAULT 5;

-- Create lance_transactions table for usage history
CREATE TABLE public.lance_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount integer NOT NULL,
  balance_after integer NOT NULL,
  type text NOT NULL DEFAULT 'usage',
  description text,
  reference_id uuid,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.lance_transactions ENABLE ROW LEVEL SECURITY;

-- Users can view their own lance transactions
CREATE POLICY "Users can view own lance transactions"
  ON public.lance_transactions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Users can insert their own lance transactions
CREATE POLICY "Users can insert own lance transactions"
  ON public.lance_transactions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Function to consume a lance
CREATE OR REPLACE FUNCTION public.consume_lance(p_user_id uuid, p_description text DEFAULT '', p_reference_id uuid DEFAULT NULL)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_balance integer;
BEGIN
  -- Lock the row for update
  SELECT lances_balance INTO v_balance
  FROM public.profiles
  WHERE id = p_user_id
  FOR UPDATE;

  IF v_balance IS NULL OR v_balance <= 0 THEN
    RETURN false;
  END IF;

  -- Decrement balance
  UPDATE public.profiles
  SET lances_balance = lances_balance - 1
  WHERE id = p_user_id;

  -- Record transaction
  INSERT INTO public.lance_transactions (user_id, amount, balance_after, type, description, reference_id)
  VALUES (p_user_id, -1, v_balance - 1, 'usage', p_description, p_reference_id);

  RETURN true;
END;
$$;

-- Function to add lances (for purchases/subscriptions)
CREATE OR REPLACE FUNCTION public.add_lances(p_user_id uuid, p_amount integer, p_description text DEFAULT '')
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_new_balance integer;
BEGIN
  UPDATE public.profiles
  SET lances_balance = lances_balance + p_amount
  WHERE id = p_user_id
  RETURNING lances_balance INTO v_new_balance;

  INSERT INTO public.lance_transactions (user_id, amount, balance_after, type, description)
  VALUES (p_user_id, p_amount, v_new_balance, 'credit', p_description);

  RETURN v_new_balance;
END;
$$;
