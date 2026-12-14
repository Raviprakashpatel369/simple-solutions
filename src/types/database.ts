export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      booking_reviews: {
        Row: {
          booking_id: string;
          comment: string;
          created_at: string;
          customer_id: string;
          handyman_id: string;
          id: string;
          rating: number;
        };
        Insert: {
          booking_id: string;
          comment?: string;
          created_at?: string;
          customer_id: string;
          handyman_id: string;
          id?: string;
          rating: number;
        };
        Update: {
          booking_id?: string;
          comment?: string;
          created_at?: string;
          customer_id?: string;
          handyman_id?: string;
          id?: string;
          rating?: number;
        };
        Relationships: [
          {
            foreignKeyName: "booking_reviews_booking_id_fkey";
            columns: ["booking_id"];
            isOneToOne: true;
            referencedRelation: "bookings";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "booking_reviews_customer_id_fkey";
            columns: ["customer_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "booking_reviews_handyman_id_fkey";
            columns: ["handyman_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      bookings: {
        Row: {
          address_line: string;
          admin_notes: string;
          assigned_at: string | null;
          booking_code: string;
          cancelled_reason: string | null;
          category_id: string;
          completed_at: string | null;
          created_at: string;
          customer_id: string;
          customer_phone: string;
          estimated_price: number;
          final_price: number | null;
          handyman_id: string | null;
          handyman_notes: string;
          id: string;
          issue_description: string;
          issue_title: string;
          landmark: string;
          payment_method: string;
          payment_status: string;
          preferred_date: string;
          preferred_slot: string;
          status: string;
          updated_at: string;
          zone_slug: string;
        };
        Insert: {
          address_line: string;
          admin_notes?: string;
          assigned_at?: string | null;
          booking_code?: string;
          cancelled_reason?: string | null;
          category_id: string;
          completed_at?: string | null;
          created_at?: string;
          customer_id: string;
          customer_phone: string;
          estimated_price?: number;
          final_price?: number | null;
          handyman_id?: string | null;
          handyman_notes?: string;
          id?: string;
          issue_description?: string;
          issue_title: string;
          landmark?: string;
          payment_method?: string;
          payment_status?: string;
          preferred_date: string;
          preferred_slot: string;
          status?: string;
          updated_at?: string;
          zone_slug: string;
        };
        Update: {
          address_line?: string;
          admin_notes?: string;
          assigned_at?: string | null;
          booking_code?: string;
          cancelled_reason?: string | null;
          category_id?: string;
          completed_at?: string | null;
          created_at?: string;
          customer_id?: string;
          customer_phone?: string;
          estimated_price?: number;
          final_price?: number | null;
          handyman_id?: string | null;
          handyman_notes?: string;
          id?: string;
          issue_description?: string;
          issue_title?: string;
          landmark?: string;
          payment_method?: string;
          payment_status?: string;
          preferred_date?: string;
          preferred_slot?: string;
          status?: string;
          updated_at?: string;
          zone_slug?: string;
        };
        Relationships: [
          {
            foreignKeyName: "bookings_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "service_categories";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bookings_customer_id_fkey";
            columns: ["customer_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bookings_handyman_id_fkey";
            columns: ["handyman_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bookings_zone_slug_fkey";
            columns: ["zone_slug"];
            isOneToOne: false;
            referencedRelation: "warangal_zones";
            referencedColumns: ["slug"];
          },
        ];
      };
      handyman_profiles: {
        Row: {
          admin_notes: string;
          bio: string;
          completed_jobs_count: number;
          created_at: string;
          experience_years: number;
          govt_id_last4: string;
          govt_id_type: string;
          id_document_path: string | null;
          is_available: boolean;
          primary_category_id: string | null;
          rating_avg: number;
          rating_count: number;
          service_zones: string[];
          skill_slugs: string[];
          updated_at: string;
          upi_id: string;
          user_id: string;
          verification_status: string;
          verified_at: string | null;
          verified_by: string | null;
          whatsapp_number: string;
        };
        Insert: {
          admin_notes?: string;
          bio?: string;
          completed_jobs_count?: number;
          created_at?: string;
          experience_years?: number;
          govt_id_last4?: string;
          govt_id_type?: string;
          id_document_path?: string | null;
          is_available?: boolean;
          primary_category_id?: string | null;
          rating_avg?: number;
          rating_count?: number;
          service_zones?: string[];
          skill_slugs?: string[];
          updated_at?: string;
          upi_id?: string;
          user_id: string;
          verification_status?: string;
          verified_at?: string | null;
          verified_by?: string | null;
          whatsapp_number?: string;
        };
        Update: {
          admin_notes?: string;
          bio?: string;
          completed_jobs_count?: number;
          created_at?: string;
          experience_years?: number;
          govt_id_last4?: string;
          govt_id_type?: string;
          id_document_path?: string | null;
          is_available?: boolean;
          primary_category_id?: string | null;
          rating_avg?: number;
          rating_count?: number;
          service_zones?: string[];
          skill_slugs?: string[];
          updated_at?: string;
          upi_id?: string;
          user_id?: string;
          verification_status?: string;
          verified_at?: string | null;
          verified_by?: string | null;
          whatsapp_number?: string;
        };
        Relationships: [
          {
            foreignKeyName: "handyman_profiles_primary_category_id_fkey";
            columns: ["primary_category_id"];
            isOneToOne: false;
            referencedRelation: "service_categories";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "handyman_profiles_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "handyman_profiles_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          default_address: string;
          default_zone: string | null;
          email: string | null;
          full_name: string;
          id: string;
          is_active: boolean;
          phone: string;
          preferred_lang: string;
          role: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          default_address?: string;
          default_zone?: string | null;
          email?: string | null;
          full_name?: string;
          id: string;
          is_active?: boolean;
          phone?: string;
          preferred_lang?: string;
          role?: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          default_address?: string;
          default_zone?: string | null;
          email?: string | null;
          full_name?: string;
          id?: string;
          is_active?: boolean;
          phone?: string;
          preferred_lang?: string;
          role?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_default_zone_fkey";
            columns: ["default_zone"];
            isOneToOne: false;
            referencedRelation: "warangal_zones";
            referencedColumns: ["slug"];
          },
        ];
      };
      service_categories: {
        Row: {
          created_at: string;
          description: string;
          icon_name: string;
          id: string;
          is_active: boolean;
          name: string;
          name_te: string;
          slug: string;
          sort_order: number;
          starting_price: number;
          visit_charge: number;
        };
        Insert: {
          created_at?: string;
          description?: string;
          icon_name?: string;
          id?: string;
          is_active?: boolean;
          name: string;
          name_te?: string;
          slug: string;
          sort_order?: number;
          starting_price?: number;
          visit_charge?: number;
        };
        Update: {
          created_at?: string;
          description?: string;
          icon_name?: string;
          id?: string;
          is_active?: boolean;
          name?: string;
          name_te?: string;
          slug?: string;
          sort_order?: number;
          starting_price?: number;
          visit_charge?: number;
        };
        Relationships: [];
      };
      warangal_zones: {
        Row: {
          area_group: string;
          created_at: string;
          is_active: boolean;
          name: string;
          name_te: string;
          slug: string;
          sort_order: number;
        };
        Insert: {
          area_group?: string;
          created_at?: string;
          is_active?: boolean;
          name: string;
          name_te?: string;
          slug: string;
          sort_order?: number;
        };
        Update: {
          area_group?: string;
          created_at?: string;
          is_active?: boolean;
          name?: string;
          name_te?: string;
          slug?: string;
          sort_order?: number;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

export type UserRole = "customer" | "handyman" | "admin";
export type VerificationStatus = "pending" | "verified" | "rejected" | "suspended";
export type BookingStatus =
  | "pending"
  | "assigned"
  | "accepted"
  | "in_progress"
  | "completed"
  | "cancelled";
export type TimeSlot =
  | "morning_9_12"
  | "afternoon_12_3"
  | "evening_3_6"
  | "urgent_asap";

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type HandymanProfile = Database["public"]["Tables"]["handyman_profiles"]["Row"];
export type ServiceCategory = Database["public"]["Tables"]["service_categories"]["Row"];
export type WarangalZone = Database["public"]["Tables"]["warangal_zones"]["Row"];
export type Booking = Database["public"]["Tables"]["bookings"]["Row"];
export type BookingReview = Database["public"]["Tables"]["booking_reviews"]["Row"];
