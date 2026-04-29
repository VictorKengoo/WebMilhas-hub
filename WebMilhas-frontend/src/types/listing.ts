/** Shape alinhado à API SQLite/backend (sem Supabase) */
export interface ListingRow {
  id: string;
  seller_id: string;
  status?: string;
  listing_type: string;
  title: string;
  description?: string | null;
  price_total: number;
  airline: string;
  origin_code?: string | null;
  origin_name?: string | null;
  destination_code?: string | null;
  destination_name?: string | null;
  departure_date?: string | null;
  return_date?: string | null;
  is_round_trip?: boolean | null;
  cabin_class?: string | null;
  passengers?: number | null;
  mileage_quantity?: number | null;
  price_per_mile?: number | null;
  views_count?: number;
  created_at?: string;
  updated_at?: string;
  seller?: {
    id: string;
    display_name?: string | null;
    full_name?: string | null;
    avatar_url?: string | null;
    reputation_score?: number;
  } | null;
}
