
-- Add trip_type column for national/international classification
ALTER TABLE public.trip_requests ADD COLUMN IF NOT EXISTS trip_type text NOT NULL DEFAULT 'nacional';
