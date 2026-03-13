
-- Fix overly permissive INSERT policy
DROP POLICY "Service role can insert payment transactions" ON public.payment_transactions;

CREATE POLICY "Users can insert their own payment transactions"
ON public.payment_transactions
FOR INSERT
WITH CHECK (auth.uid() = user_id);
