export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      airports_cache: {
        Row: {
          cached_at: string | null
          city: string
          city_en: string | null
          country: string
          country_code: string | null
          expires_at: string | null
          iata_code: string
          icao_code: string | null
          id: string
          is_active: boolean | null
          latitude: number | null
          longitude: number | null
          name: string
          name_en: string | null
          search_count: number | null
          timezone: string | null
        }
        Insert: {
          cached_at?: string | null
          city: string
          city_en?: string | null
          country: string
          country_code?: string | null
          expires_at?: string | null
          iata_code: string
          icao_code?: string | null
          id?: string
          is_active?: boolean | null
          latitude?: number | null
          longitude?: number | null
          name: string
          name_en?: string | null
          search_count?: number | null
          timezone?: string | null
        }
        Update: {
          cached_at?: string | null
          city?: string
          city_en?: string | null
          country?: string
          country_code?: string | null
          expires_at?: string | null
          iata_code?: string
          icao_code?: string | null
          id?: string
          is_active?: boolean | null
          latitude?: number | null
          longitude?: number | null
          name?: string
          name_en?: string | null
          search_count?: number | null
          timezone?: string | null
        }
        Relationships: []
      }
      bids: {
        Row: {
          created_at: string | null
          expires_at: string
          id: string
          mileage_quantity: number
          platform_fee: number | null
          price_per_thousand: number
          seller_id: string
          status: string
          total_price: number
          trip_request_id: string
          ttl_hours: number | null
        }
        Insert: {
          created_at?: string | null
          expires_at: string
          id?: string
          mileage_quantity: number
          platform_fee?: number | null
          price_per_thousand: number
          seller_id: string
          status?: string
          total_price: number
          trip_request_id: string
          ttl_hours?: number | null
        }
        Update: {
          created_at?: string | null
          expires_at?: string
          id?: string
          mileage_quantity?: number
          platform_fee?: number | null
          price_per_thousand?: number
          seller_id?: string
          status?: string
          total_price?: number
          trip_request_id?: string
          ttl_hours?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "bids_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bids_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bids_trip_request_id_fkey"
            columns: ["trip_request_id"]
            isOneToOne: false
            referencedRelation: "trip_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          buyer_id: string
          created_at: string | null
          id: string
          is_buyer_blocked: boolean | null
          is_seller_blocked: boolean | null
          last_message_at: string | null
          listing_id: string
          seller_id: string
          updated_at: string | null
        }
        Insert: {
          buyer_id: string
          created_at?: string | null
          id?: string
          is_buyer_blocked?: boolean | null
          is_seller_blocked?: boolean | null
          last_message_at?: string | null
          listing_id: string
          seller_id: string
          updated_at?: string | null
        }
        Update: {
          buyer_id?: string
          created_at?: string | null
          id?: string
          is_buyer_blocked?: boolean | null
          is_seller_blocked?: boolean | null
          last_message_at?: string | null
          listing_id?: string
          seller_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conversations_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      favorites: {
        Row: {
          created_at: string | null
          id: string
          listing_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          listing_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          listing_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lance_transactions: {
        Row: {
          amount: number
          balance_after: number
          created_at: string
          description: string | null
          id: string
          reference_id: string | null
          type: string
          user_id: string
        }
        Insert: {
          amount: number
          balance_after: number
          created_at?: string
          description?: string | null
          id?: string
          reference_id?: string | null
          type?: string
          user_id: string
        }
        Update: {
          amount?: number
          balance_after?: number
          created_at?: string
          description?: string | null
          id?: string
          reference_id?: string | null
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      listings: {
        Row: {
          airline: string
          cabin_class: Database["public"]["Enums"]["cabin_class"] | null
          created_at: string | null
          departure_date: string | null
          description: string | null
          destination_code: string | null
          destination_name: string | null
          expires_at: string | null
          favorites_count: number | null
          id: string
          is_mileage_hidden: boolean | null
          is_round_trip: boolean | null
          listing_type: Database["public"]["Enums"]["listing_type"]
          mileage_quantity: number | null
          origin_code: string | null
          origin_name: string | null
          passengers: number | null
          price_per_mile: number | null
          price_total: number
          return_date: string | null
          seller_id: string
          status: Database["public"]["Enums"]["listing_status"] | null
          title: string
          updated_at: string | null
          views_count: number | null
        }
        Insert: {
          airline: string
          cabin_class?: Database["public"]["Enums"]["cabin_class"] | null
          created_at?: string | null
          departure_date?: string | null
          description?: string | null
          destination_code?: string | null
          destination_name?: string | null
          expires_at?: string | null
          favorites_count?: number | null
          id?: string
          is_mileage_hidden?: boolean | null
          is_round_trip?: boolean | null
          listing_type: Database["public"]["Enums"]["listing_type"]
          mileage_quantity?: number | null
          origin_code?: string | null
          origin_name?: string | null
          passengers?: number | null
          price_per_mile?: number | null
          price_total: number
          return_date?: string | null
          seller_id: string
          status?: Database["public"]["Enums"]["listing_status"] | null
          title: string
          updated_at?: string | null
          views_count?: number | null
        }
        Update: {
          airline?: string
          cabin_class?: Database["public"]["Enums"]["cabin_class"] | null
          created_at?: string | null
          departure_date?: string | null
          description?: string | null
          destination_code?: string | null
          destination_name?: string | null
          expires_at?: string | null
          favorites_count?: number | null
          id?: string
          is_mileage_hidden?: boolean | null
          is_round_trip?: boolean | null
          listing_type?: Database["public"]["Enums"]["listing_type"]
          mileage_quantity?: number | null
          origin_code?: string | null
          origin_name?: string | null
          passengers?: number | null
          price_per_mile?: number | null
          price_total?: number
          return_date?: string | null
          seller_id?: string
          status?: Database["public"]["Enums"]["listing_status"] | null
          title?: string
          updated_at?: string | null
          views_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "listings_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listings_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string | null
          id: string
          is_read: boolean | null
          read_at: string | null
          sender_id: string
        }
        Insert: {
          content: string
          conversation_id: string
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          read_at?: string | null
          sender_id: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          read_at?: string | null
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string | null
          data: Json | null
          id: string
          is_read: boolean | null
          message: string
          read_at: string | null
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          data?: Json | null
          id?: string
          is_read?: boolean | null
          message: string
          read_at?: string | null
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          data?: Json | null
          id?: string
          is_read?: boolean | null
          message?: string
          read_at?: string | null
          title?: string
          type?: Database["public"]["Enums"]["notification_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          bid_id: string
          booking_code: string | null
          buyer_id: string
          completed_at: string | null
          created_at: string | null
          id: string
          issued_at: string | null
          paid_at: string | null
          platform_fee: number | null
          seller_id: string
          status: string
          ticket_pdf_url: string | null
          total_price: number
          trip_request_id: string
          updated_at: string | null
        }
        Insert: {
          bid_id: string
          booking_code?: string | null
          buyer_id: string
          completed_at?: string | null
          created_at?: string | null
          id?: string
          issued_at?: string | null
          paid_at?: string | null
          platform_fee?: number | null
          seller_id: string
          status?: string
          ticket_pdf_url?: string | null
          total_price: number
          trip_request_id: string
          updated_at?: string | null
        }
        Update: {
          bid_id?: string
          booking_code?: string | null
          buyer_id?: string
          completed_at?: string | null
          created_at?: string | null
          id?: string
          issued_at?: string | null
          paid_at?: string | null
          platform_fee?: number | null
          seller_id?: string
          status?: string
          ticket_pdf_url?: string | null
          total_price?: number
          trip_request_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_bid_id_fkey"
            columns: ["bid_id"]
            isOneToOne: false
            referencedRelation: "bids"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_trip_request_id_fkey"
            columns: ["trip_request_id"]
            isOneToOne: false
            referencedRelation: "trip_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_transactions: {
        Row: {
          amount: number
          boleto_url: string | null
          card_brand: string | null
          card_last_digits: string | null
          created_at: string
          description: string | null
          expires_at: string | null
          external_id: string | null
          id: string
          installments: number | null
          listing_id: string | null
          metadata: Json | null
          paid_at: string | null
          payment_gateway: string | null
          payment_method: string
          pix_copy_paste: string | null
          pix_qr_code_base64: string | null
          status: string
          user_id: string
        }
        Insert: {
          amount: number
          boleto_url?: string | null
          card_brand?: string | null
          card_last_digits?: string | null
          created_at?: string
          description?: string | null
          expires_at?: string | null
          external_id?: string | null
          id?: string
          installments?: number | null
          listing_id?: string | null
          metadata?: Json | null
          paid_at?: string | null
          payment_gateway?: string | null
          payment_method?: string
          pix_copy_paste?: string | null
          pix_qr_code_base64?: string | null
          status?: string
          user_id: string
        }
        Update: {
          amount?: number
          boleto_url?: string | null
          card_brand?: string | null
          card_last_digits?: string | null
          created_at?: string
          description?: string | null
          expires_at?: string | null
          external_id?: string | null
          id?: string
          installments?: number | null
          listing_id?: string | null
          metadata?: Json | null
          paid_at?: string | null
          payment_gateway?: string | null
          payment_method?: string
          pix_copy_paste?: string | null
          pix_qr_code_base64?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_transactions_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_webhook_logs: {
        Row: {
          created_at: string
          event_type: string
          external_id: string | null
          gateway: string
          id: string
          payload: Json
          processed: boolean | null
        }
        Insert: {
          created_at?: string
          event_type: string
          external_id?: string | null
          gateway: string
          id?: string
          payload: Json
          processed?: boolean | null
        }
        Update: {
          created_at?: string
          event_type?: string
          external_id?: string | null
          gateway?: string
          id?: string
          payload?: Json
          processed?: boolean | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          cpf_cnpj: string | null
          created_at: string | null
          credits: number
          display_name: string | null
          email: string
          full_name: string | null
          has_used_free_ad: boolean
          id: string
          is_email_verified: boolean | null
          is_phone_verified: boolean | null
          is_verified: boolean | null
          lances_balance: number
          notification_preferences: Json | null
          phone: string | null
          preferred_language: string | null
          preferred_mode: string | null
          preferred_theme: string | null
          reputation_score: number | null
          subscription_plan: string
          total_purchases: number | null
          total_reviews: number | null
          total_sales: number | null
          updated_at: string | null
          user_type: Database["public"]["Enums"]["user_type"] | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          cpf_cnpj?: string | null
          created_at?: string | null
          credits?: number
          display_name?: string | null
          email: string
          full_name?: string | null
          has_used_free_ad?: boolean
          id: string
          is_email_verified?: boolean | null
          is_phone_verified?: boolean | null
          is_verified?: boolean | null
          lances_balance?: number
          notification_preferences?: Json | null
          phone?: string | null
          preferred_language?: string | null
          preferred_mode?: string | null
          preferred_theme?: string | null
          reputation_score?: number | null
          subscription_plan?: string
          total_purchases?: number | null
          total_reviews?: number | null
          total_sales?: number | null
          updated_at?: string | null
          user_type?: Database["public"]["Enums"]["user_type"] | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          cpf_cnpj?: string | null
          created_at?: string | null
          credits?: number
          display_name?: string | null
          email?: string
          full_name?: string | null
          has_used_free_ad?: boolean
          id?: string
          is_email_verified?: boolean | null
          is_phone_verified?: boolean | null
          is_verified?: boolean | null
          lances_balance?: number
          notification_preferences?: Json | null
          phone?: string | null
          preferred_language?: string | null
          preferred_mode?: string | null
          preferred_theme?: string | null
          reputation_score?: number | null
          subscription_plan?: string
          total_purchases?: number | null
          total_reviews?: number | null
          total_sales?: number | null
          updated_at?: string | null
          user_type?: Database["public"]["Enums"]["user_type"] | null
        }
        Relationships: []
      }
      reports: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          reason: string
          reported_listing_id: string | null
          reported_user_id: string | null
          reporter_id: string
          resolution_notes: string | null
          resolved_at: string | null
          resolved_by: string | null
          status: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          reason: string
          reported_listing_id?: string | null
          reported_user_id?: string | null
          reporter_id: string
          resolution_notes?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          reason?: string
          reported_listing_id?: string | null
          reported_user_id?: string | null
          reporter_id?: string
          resolution_notes?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reports_reported_listing_id_fkey"
            columns: ["reported_listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_reported_user_id_fkey"
            columns: ["reported_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_reported_user_id_fkey"
            columns: ["reported_user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_resolved_by_fkey"
            columns: ["resolved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_resolved_by_fkey"
            columns: ["resolved_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          comment: string | null
          created_at: string | null
          id: string
          listing_id: string
          rating: number
          responded_at: string | null
          reviewed_user_id: string
          reviewer_id: string
          seller_response: string | null
        }
        Insert: {
          comment?: string | null
          created_at?: string | null
          id?: string
          listing_id: string
          rating: number
          responded_at?: string | null
          reviewed_user_id: string
          reviewer_id: string
          seller_response?: string | null
        }
        Update: {
          comment?: string | null
          created_at?: string | null
          id?: string
          listing_id?: string
          rating?: number
          responded_at?: string | null
          reviewed_user_id?: string
          reviewer_id?: string
          seller_response?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reviewed_user_id_fkey"
            columns: ["reviewed_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reviewed_user_id_fkey"
            columns: ["reviewed_user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_searches: {
        Row: {
          created_at: string | null
          filters: Json
          id: string
          last_notified_at: string | null
          name: string
          notify_on_match: boolean | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          filters: Json
          id?: string
          last_notified_at?: string | null
          name: string
          notify_on_match?: boolean | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          filters?: Json
          id?: string
          last_notified_at?: string | null
          name?: string
          notify_on_match?: boolean | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_searches_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_searches_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      transactions: {
        Row: {
          buyer_id: string
          completed_at: string | null
          counter_price: number | null
          created_at: string | null
          id: string
          listing_id: string
          notes: string | null
          proposed_price: number
          seller_id: string
          status: Database["public"]["Enums"]["transaction_status"] | null
          updated_at: string | null
        }
        Insert: {
          buyer_id: string
          completed_at?: string | null
          counter_price?: number | null
          created_at?: string | null
          id?: string
          listing_id: string
          notes?: string | null
          proposed_price: number
          seller_id: string
          status?: Database["public"]["Enums"]["transaction_status"] | null
          updated_at?: string | null
        }
        Update: {
          buyer_id?: string
          completed_at?: string | null
          counter_price?: number | null
          created_at?: string | null
          id?: string
          listing_id?: string
          notes?: string | null
          proposed_price?: number
          seller_id?: string
          status?: Database["public"]["Enums"]["transaction_status"] | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transactions_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_requests: {
        Row: {
          bids_count: number | null
          buyer_id: string
          cabin_class: string | null
          created_at: string | null
          departure_date: string
          destination_code: string
          destination_name: string
          expires_at: string | null
          id: string
          is_round_trip: boolean | null
          notes: string | null
          origin_code: string
          origin_name: string
          passengers: number | null
          return_date: string | null
          status: string
          trip_type: string
          updated_at: string | null
        }
        Insert: {
          bids_count?: number | null
          buyer_id: string
          cabin_class?: string | null
          created_at?: string | null
          departure_date: string
          destination_code: string
          destination_name: string
          expires_at?: string | null
          id?: string
          is_round_trip?: boolean | null
          notes?: string | null
          origin_code: string
          origin_name: string
          passengers?: number | null
          return_date?: string | null
          status?: string
          trip_type?: string
          updated_at?: string | null
        }
        Update: {
          bids_count?: number | null
          buyer_id?: string
          cabin_class?: string | null
          created_at?: string | null
          departure_date?: string
          destination_code?: string
          destination_name?: string
          expires_at?: string | null
          id?: string
          is_round_trip?: boolean | null
          notes?: string | null
          origin_code?: string
          origin_name?: string
          passengers?: number | null
          return_date?: string | null
          status?: string
          trip_type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "trip_requests_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trip_requests_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      public_profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string | null
          display_name: string | null
          id: string | null
          is_verified: boolean | null
          reputation_score: number | null
          total_reviews: number | null
          total_sales: number | null
          user_type: Database["public"]["Enums"]["user_type"] | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string | null
          display_name?: string | null
          id?: string | null
          is_verified?: boolean | null
          reputation_score?: number | null
          total_reviews?: number | null
          total_sales?: number | null
          user_type?: Database["public"]["Enums"]["user_type"] | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string | null
          display_name?: string | null
          id?: string | null
          is_verified?: boolean | null
          reputation_score?: number | null
          total_reviews?: number | null
          total_sales?: number | null
          user_type?: Database["public"]["Enums"]["user_type"] | null
        }
        Relationships: []
      }
    }
    Functions: {
      add_lances: {
        Args: { p_amount: number; p_description?: string; p_user_id: string }
        Returns: number
      }
      consume_lance: {
        Args: {
          p_description?: string
          p_reference_id?: string
          p_user_id: string
        }
        Returns: boolean
      }
      count_user_monthly_listings: {
        Args: { p_user_id: string }
        Returns: number
      }
      get_user_id: { Args: never; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_listing_views: {
        Args: { listing_id: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
      cabin_class: "economy" | "premium_economy" | "business" | "first"
      listing_status: "active" | "sold" | "pending" | "expired"
      listing_type: "trecho" | "milhas"
      notification_type: "message" | "transaction" | "system" | "alert"
      transaction_status:
        | "pending"
        | "accepted"
        | "rejected"
        | "completed"
        | "cancelled"
      user_type: "PF" | "PJ"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
      cabin_class: ["economy", "premium_economy", "business", "first"],
      listing_status: ["active", "sold", "pending", "expired"],
      listing_type: ["trecho", "milhas"],
      notification_type: ["message", "transaction", "system", "alert"],
      transaction_status: [
        "pending",
        "accepted",
        "rejected",
        "completed",
        "cancelled",
      ],
      user_type: ["PF", "PJ"],
    },
  },
} as const
