-- Fix: Restrict notification INSERT policy to prevent spam
-- Drop the overly permissive policy
DROP POLICY IF EXISTS "System and triggers can create notifications" ON public.notifications;

-- SECURITY DEFINER triggers run as the function owner and bypass RLS,
-- so they will still work. This policy prevents regular authenticated users
-- from creating fake notifications for other users.
-- Only allow service_role to insert notifications directly
CREATE POLICY "Service role can create notifications"
  ON public.notifications FOR INSERT
  TO service_role
  WITH CHECK (true);