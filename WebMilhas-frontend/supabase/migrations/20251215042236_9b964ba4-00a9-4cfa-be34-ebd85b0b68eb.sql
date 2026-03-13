-- Fix SECURITY DEFINER view warning by recreating with SECURITY INVOKER
DROP VIEW IF EXISTS public.public_profiles;

CREATE VIEW public.public_profiles 
WITH (security_invoker = true)
AS
SELECT 
  id,
  display_name,
  avatar_url,
  bio,
  user_type,
  is_verified,
  reputation_score,
  total_reviews,
  total_sales,
  created_at
FROM public.profiles;

-- Re-grant access to the view
GRANT SELECT ON public.public_profiles TO anon, authenticated;