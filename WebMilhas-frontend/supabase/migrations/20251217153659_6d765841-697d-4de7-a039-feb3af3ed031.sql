-- Add preferred_mode column to profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS preferred_mode text DEFAULT 'buyer' CHECK (preferred_mode IN ('buyer', 'seller'));

-- Update handle_new_user function to include preferred_mode
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER 
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url, user_type, preferred_mode)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name'),
    NEW.raw_user_meta_data ->> 'avatar_url',
    COALESCE((NEW.raw_user_meta_data ->> 'user_type')::user_type, 'PF'),
    COALESCE(NEW.raw_user_meta_data ->> 'preferred_mode', 'buyer')
  );
  
  -- Assign default user role
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user');
  
  RETURN NEW;
END;
$$;