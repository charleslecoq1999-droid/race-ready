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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      pace_goals: {
        Row: {
          created_at: string
          current_pb: string | null
          distance: string
          id: string
          is_pr: boolean
          pb_achieved_at: string | null
          pb_race_name: string | null
          profile_id: string
          recorded_at: string | null
          target_time: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          current_pb?: string | null
          distance: string
          id?: string
          is_pr?: boolean
          pb_achieved_at?: string | null
          pb_race_name?: string | null
          profile_id: string
          recorded_at?: string | null
          target_time?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          current_pb?: string | null
          distance?: string
          id?: string
          is_pr?: boolean
          pb_achieved_at?: string | null
          pb_race_name?: string | null
          profile_id?: string
          recorded_at?: string | null
          target_time?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pace_goals_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          address: string | null
          avatar_url: string | null
          bio: string | null
          birth_date: string | null
          calendar_token: string | null
          city: string | null
          club: string | null
          country: string | null
          created_at: string
          disciplines: string[]
          emergency_contact_name: string | null
          emergency_contact_phone: string | null
          ffa_licence: string | null
          fftri_licence: string | null
          first_name: string | null
          id: string
          is_profile_complete: boolean
          last_name: string | null
          level: string | null
          medical_cert_expires_at: string | null
          medical_cert_url: string | null
          postal_code: string | null
          preferred_distances: string[]
          stripe_customer_id: string | null
          subscription_expires_at: string | null
          subscription_tier: Database["public"]["Enums"]["subscription_tier"]
          updated_at: string
          user_id: string
        }
        Insert: {
          address?: string | null
          avatar_url?: string | null
          bio?: string | null
          birth_date?: string | null
          calendar_token?: string | null
          city?: string | null
          club?: string | null
          country?: string | null
          created_at?: string
          disciplines?: string[]
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          ffa_licence?: string | null
          fftri_licence?: string | null
          first_name?: string | null
          id?: string
          is_profile_complete?: boolean
          last_name?: string | null
          level?: string | null
          medical_cert_expires_at?: string | null
          medical_cert_url?: string | null
          postal_code?: string | null
          preferred_distances?: string[]
          stripe_customer_id?: string | null
          subscription_expires_at?: string | null
          subscription_tier?: Database["public"]["Enums"]["subscription_tier"]
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string | null
          avatar_url?: string | null
          bio?: string | null
          birth_date?: string | null
          calendar_token?: string | null
          city?: string | null
          club?: string | null
          country?: string | null
          created_at?: string
          disciplines?: string[]
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          ffa_licence?: string | null
          fftri_licence?: string | null
          first_name?: string | null
          id?: string
          is_profile_complete?: boolean
          last_name?: string | null
          level?: string | null
          medical_cert_expires_at?: string | null
          medical_cert_url?: string | null
          postal_code?: string | null
          preferred_distances?: string[]
          stripe_customer_id?: string | null
          subscription_expires_at?: string | null
          subscription_tier?: Database["public"]["Enums"]["subscription_tier"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      race_alerts: {
        Row: {
          created_at: string
          dedupe_key: string | null
          dismissed_at: string | null
          id: string
          is_active: boolean
          kind: Database["public"]["Enums"]["race_alert_kind"] | null
          message: string | null
          notified_1_day: boolean
          notified_7_days: boolean
          notified_at_open: boolean
          notify_1_day: boolean
          notify_7_days: boolean
          notify_at_open: boolean
          race_id: string
          triggered_at: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          dedupe_key?: string | null
          dismissed_at?: string | null
          id?: string
          is_active?: boolean
          kind?: Database["public"]["Enums"]["race_alert_kind"] | null
          message?: string | null
          notified_1_day?: boolean
          notified_7_days?: boolean
          notified_at_open?: boolean
          notify_1_day?: boolean
          notify_7_days?: boolean
          notify_at_open?: boolean
          race_id: string
          triggered_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          dedupe_key?: string | null
          dismissed_at?: string | null
          id?: string
          is_active?: boolean
          kind?: Database["public"]["Enums"]["race_alert_kind"] | null
          message?: string | null
          notified_1_day?: boolean
          notified_7_days?: boolean
          notified_at_open?: boolean
          notify_1_day?: boolean
          notify_7_days?: boolean
          notify_at_open?: boolean
          race_id?: string
          triggered_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "race_alerts_race_id_fkey"
            columns: ["race_id"]
            isOneToOne: false
            referencedRelation: "races"
            referencedColumns: ["id"]
          },
        ]
      }
      race_predictions: {
        Row: {
          based_on_distance: string | null
          based_on_time: string | null
          confidence: string | null
          created_at: string
          id: string
          predicted_pace_seconds_per_km: number | null
          predicted_time: string
          updated_at: string
          user_id: string
          user_race_id: string
        }
        Insert: {
          based_on_distance?: string | null
          based_on_time?: string | null
          confidence?: string | null
          created_at?: string
          id?: string
          predicted_pace_seconds_per_km?: number | null
          predicted_time: string
          updated_at?: string
          user_id: string
          user_race_id: string
        }
        Update: {
          based_on_distance?: string | null
          based_on_time?: string | null
          confidence?: string | null
          created_at?: string
          id?: string
          predicted_pace_seconds_per_km?: number | null
          predicted_time?: string
          updated_at?: string
          user_id?: string
          user_race_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "race_predictions_user_race_id_fkey"
            columns: ["user_race_id"]
            isOneToOne: true
            referencedRelation: "user_races"
            referencedColumns: ["id"]
          },
        ]
      }
      races: {
        Row: {
          city: string | null
          country: string | null
          country_code: string | null
          course_map_url: string | null
          cover_image_url: string | null
          created_at: string
          description: string | null
          distance_label: string
          edition_year: number | null
          elevation_gain: number | null
          has_waitlist: boolean
          id: string
          is_fast_course: boolean
          is_pb_course: boolean
          is_sold_out: boolean
          label: string | null
          latitude: number | null
          longitude: number | null
          max_participants: number | null
          men_course_record: string | null
          name: string
          official_website: string | null
          race_date: string | null
          race_date_end: string | null
          race_type: string
          region: string | null
          registration_closes_at: string | null
          registration_opens_at: string | null
          registration_url: string | null
          slug: string | null
          tags: string[]
          updated_at: string
          waitlist_url: string | null
          women_course_record: string | null
        }
        Insert: {
          city?: string | null
          country?: string | null
          country_code?: string | null
          course_map_url?: string | null
          cover_image_url?: string | null
          created_at?: string
          description?: string | null
          distance_label: string
          edition_year?: number | null
          elevation_gain?: number | null
          has_waitlist?: boolean
          id?: string
          is_fast_course?: boolean
          is_pb_course?: boolean
          is_sold_out?: boolean
          label?: string | null
          latitude?: number | null
          longitude?: number | null
          max_participants?: number | null
          men_course_record?: string | null
          name: string
          official_website?: string | null
          race_date?: string | null
          race_date_end?: string | null
          race_type: string
          region?: string | null
          registration_closes_at?: string | null
          registration_opens_at?: string | null
          registration_url?: string | null
          slug?: string | null
          tags?: string[]
          updated_at?: string
          waitlist_url?: string | null
          women_course_record?: string | null
        }
        Update: {
          city?: string | null
          country?: string | null
          country_code?: string | null
          course_map_url?: string | null
          cover_image_url?: string | null
          created_at?: string
          description?: string | null
          distance_label?: string
          edition_year?: number | null
          elevation_gain?: number | null
          has_waitlist?: boolean
          id?: string
          is_fast_course?: boolean
          is_pb_course?: boolean
          is_sold_out?: boolean
          label?: string | null
          latitude?: number | null
          longitude?: number | null
          max_participants?: number | null
          men_course_record?: string | null
          name?: string
          official_website?: string | null
          race_date?: string | null
          race_date_end?: string | null
          race_type?: string
          region?: string | null
          registration_closes_at?: string | null
          registration_opens_at?: string | null
          registration_url?: string | null
          slug?: string | null
          tags?: string[]
          updated_at?: string
          waitlist_url?: string | null
          women_course_record?: string | null
        }
        Relationships: []
      }
      season_feeds: {
        Row: {
          ics: string
          id: string
          updated_at: string
        }
        Insert: {
          ics?: string
          id?: string
          updated_at?: string
        }
        Update: {
          ics?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      seasons: {
        Row: {
          created_at: string
          id: string
          main_goal: string | null
          main_goal_race_id: string | null
          name: string | null
          notes: string | null
          updated_at: string
          user_id: string
          year: number
        }
        Insert: {
          created_at?: string
          id?: string
          main_goal?: string | null
          main_goal_race_id?: string | null
          name?: string | null
          notes?: string | null
          updated_at?: string
          user_id: string
          year: number
        }
        Update: {
          created_at?: string
          id?: string
          main_goal?: string | null
          main_goal_race_id?: string | null
          name?: string | null
          notes?: string | null
          updated_at?: string
          user_id?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "seasons_main_goal_race_id_fkey"
            columns: ["main_goal_race_id"]
            isOneToOne: false
            referencedRelation: "races"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          cancel_at_period_end: boolean | null
          created_at: string | null
          current_period_end: string | null
          current_period_start: string | null
          environment: string
          id: string
          price_id: string
          product_id: string
          status: string
          stripe_customer_id: string
          stripe_subscription_id: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          cancel_at_period_end?: boolean | null
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          environment?: string
          id?: string
          price_id: string
          product_id: string
          status?: string
          stripe_customer_id: string
          stripe_subscription_id: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean | null
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          environment?: string
          id?: string
          price_id?: string
          product_id?: string
          status?: string
          stripe_customer_id?: string
          stripe_subscription_id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_races: {
        Row: {
          bib_number: string | null
          bib_pdf_url: string | null
          category: string | null
          category_rank: number | null
          created_at: string
          entry_fee_cents: number | null
          finish_time: string | null
          goal_time: string | null
          id: string
          notes: string | null
          overall_rank: number | null
          paid_at: string | null
          priority: Database["public"]["Enums"]["race_priority"]
          race_id: string
          rating: number | null
          registration_url: string | null
          review: string | null
          season_year: number
          status: Database["public"]["Enums"]["race_status"]
          updated_at: string
          user_id: string
        }
        Insert: {
          bib_number?: string | null
          bib_pdf_url?: string | null
          category?: string | null
          category_rank?: number | null
          created_at?: string
          entry_fee_cents?: number | null
          finish_time?: string | null
          goal_time?: string | null
          id?: string
          notes?: string | null
          overall_rank?: number | null
          paid_at?: string | null
          priority?: Database["public"]["Enums"]["race_priority"]
          race_id: string
          rating?: number | null
          registration_url?: string | null
          review?: string | null
          season_year?: number
          status?: Database["public"]["Enums"]["race_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          bib_number?: string | null
          bib_pdf_url?: string | null
          category?: string | null
          category_rank?: number | null
          created_at?: string
          entry_fee_cents?: number | null
          finish_time?: string | null
          goal_time?: string | null
          id?: string
          notes?: string | null
          overall_rank?: number | null
          paid_at?: string | null
          priority?: Database["public"]["Enums"]["race_priority"]
          race_id?: string
          rating?: number | null
          registration_url?: string | null
          review?: string | null
          season_year?: number
          status?: Database["public"]["Enums"]["race_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_races_race_id_fkey"
            columns: ["race_id"]
            isOneToOne: false
            referencedRelation: "races"
            referencedColumns: ["id"]
          },
        ]
      }
      waitlist: {
        Row: {
          created_at: string
          discipline: string | null
          email: string
          first_name: string | null
          id: string
          level: string | null
        }
        Insert: {
          created_at?: string
          discipline?: string | null
          email: string
          first_name?: string | null
          id?: string
          level?: string | null
        }
        Update: {
          created_at?: string
          discipline?: string | null
          email?: string
          first_name?: string | null
          id?: string
          level?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_pro: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      race_alert_kind:
        | "OPEN_SOON"
        | "RACE_WEEK"
        | "DEADLINE"
        | "OPEN_NOW"
        | "PRICE_DROP"
      race_priority: "A" | "B" | "C"
      race_status:
        | "TARGETED"
        | "REGISTERED"
        | "COMPLETED"
        | "CANCELLED"
        | "DNS"
        | "DNF"
      subscription_tier: "free" | "pro"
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
      race_alert_kind: [
        "OPEN_SOON",
        "RACE_WEEK",
        "DEADLINE",
        "OPEN_NOW",
        "PRICE_DROP",
      ],
      race_priority: ["A", "B", "C"],
      race_status: [
        "TARGETED",
        "REGISTERED",
        "COMPLETED",
        "CANCELLED",
        "DNS",
        "DNF",
      ],
      subscription_tier: ["free", "pro"],
    },
  },
} as const
