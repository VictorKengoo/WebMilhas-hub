-- Fix 1: Drop overly permissive profile policy that exposes PII
DROP POLICY IF EXISTS "Authenticated users can view limited profile data" ON public.profiles;

-- Fix 2: Add INSERT policy for notifications table
CREATE POLICY "System and triggers can create notifications"
  ON public.notifications FOR INSERT
  WITH CHECK (true);

-- Note: The INSERT policy allows notifications to be created via:
-- 1. SECURITY DEFINER triggers (create_message_notification, create_transaction_notification)
-- 2. Service role access from edge functions
-- RLS still protects SELECT/UPDATE to only the notification owner