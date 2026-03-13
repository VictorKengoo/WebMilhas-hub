
-- Trip Requests (buyer creates these)
CREATE TABLE public.trip_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  origin_code TEXT NOT NULL,
  origin_name TEXT NOT NULL,
  destination_code TEXT NOT NULL,
  destination_name TEXT NOT NULL,
  departure_date DATE NOT NULL,
  return_date DATE,
  is_round_trip BOOLEAN DEFAULT false,
  passengers INTEGER DEFAULT 1,
  cabin_class TEXT DEFAULT 'economy',
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'open', -- open, closed, expired, cancelled
  bids_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ DEFAULT (now() + interval '7 days')
);

-- Bids (seller submits these on trip_requests)
CREATE TABLE public.bids (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_request_id UUID NOT NULL REFERENCES public.trip_requests(id) ON DELETE CASCADE,
  seller_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  mileage_quantity INTEGER NOT NULL, -- hidden from buyer
  price_per_thousand NUMERIC NOT NULL, -- price per milheiro in BRL
  total_price NUMERIC NOT NULL, -- final price buyer sees
  platform_fee NUMERIC DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending', -- pending, accepted, rejected, expired
  ttl_hours INTEGER DEFAULT 24,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(trip_request_id, seller_id) -- one bid per seller per request
);

-- Orders (created when buyer accepts a bid)
CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bid_id UUID NOT NULL REFERENCES public.bids(id),
  trip_request_id UUID NOT NULL REFERENCES public.trip_requests(id),
  buyer_id UUID NOT NULL REFERENCES public.profiles(id),
  seller_id UUID NOT NULL REFERENCES public.profiles(id),
  total_price NUMERIC NOT NULL,
  platform_fee NUMERIC DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'paid', -- paid, issuing, issued, completed, disputed, refunded
  booking_code TEXT, -- localizador
  ticket_pdf_url TEXT,
  paid_at TIMESTAMPTZ DEFAULT now(),
  issued_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- RLS for trip_requests
ALTER TABLE public.trip_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone authenticated can view open trip requests"
  ON public.trip_requests FOR SELECT TO authenticated
  USING (status = 'open' OR buyer_id = auth.uid());

CREATE POLICY "Buyers can create trip requests"
  ON public.trip_requests FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = buyer_id);

CREATE POLICY "Buyers can update their own trip requests"
  ON public.trip_requests FOR UPDATE TO authenticated
  USING (auth.uid() = buyer_id);

CREATE POLICY "Buyers can delete their own trip requests"
  ON public.trip_requests FOR DELETE TO authenticated
  USING (auth.uid() = buyer_id);

-- RLS for bids
ALTER TABLE public.bids ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Sellers can view their own bids"
  ON public.bids FOR SELECT TO authenticated
  USING (seller_id = auth.uid());

CREATE POLICY "Buyers can view bids on their requests"
  ON public.bids FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.trip_requests 
    WHERE trip_requests.id = bids.trip_request_id 
    AND trip_requests.buyer_id = auth.uid()
  ));

CREATE POLICY "Sellers can create bids"
  ON public.bids FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Sellers can update their own bids"
  ON public.bids FOR UPDATE TO authenticated
  USING (auth.uid() = seller_id);

-- RLS for orders
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Participants can view their orders"
  ON public.orders FOR SELECT TO authenticated
  USING (buyer_id = auth.uid() OR seller_id = auth.uid());

CREATE POLICY "System creates orders via buyer acceptance"
  ON public.orders FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = buyer_id);

CREATE POLICY "Participants can update orders"
  ON public.orders FOR UPDATE TO authenticated
  USING (buyer_id = auth.uid() OR seller_id = auth.uid());

-- Function to increment bids_count on trip_requests
CREATE OR REPLACE FUNCTION public.increment_bids_count()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  UPDATE public.trip_requests
  SET bids_count = bids_count + 1
  WHERE id = NEW.trip_request_id;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_bid_created
  AFTER INSERT ON public.bids
  FOR EACH ROW
  EXECUTE FUNCTION public.increment_bids_count();

-- Enable realtime for bids so buyers see new offers
ALTER PUBLICATION supabase_realtime ADD TABLE public.bids;
ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
