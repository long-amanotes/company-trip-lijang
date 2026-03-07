export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      announcements: {
        Row: {
          content: string
          created_at: string
          id: string
          is_pinned: boolean
          published_at: string
          severity: string
          title: string
          updated_at: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          is_pinned?: boolean
          published_at?: string
          severity?: string
          title: string
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          is_pinned?: boolean
          published_at?: string
          severity?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      content_blocks: {
        Row: {
          content: string
          created_at: string
          id: string
          section: string
          sort_order: number
          title: string
          updated_at: string
        }
        Insert: {
          content?: string
          created_at?: string
          id?: string
          section: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          section?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      flights: {
        Row: {
          airline_code: string
          airline_name: string
          arrival_airport_code: string
          arrival_city: string
          arrival_country: string
          arrival_datetime: string
          created_at: string
          departure_airport_code: string
          departure_city: string
          departure_country: string
          departure_datetime: string
          direction: string
          flight_number: string
          id: string
          leg_order: number
          notes: string | null
          seat_layout_id: string | null
          updated_at: string
        }
        Insert: {
          airline_code: string
          airline_name: string
          arrival_airport_code: string
          arrival_city: string
          arrival_country: string
          arrival_datetime: string
          created_at?: string
          departure_airport_code: string
          departure_city: string
          departure_country: string
          departure_datetime: string
          direction: string
          flight_number: string
          id?: string
          leg_order?: number
          notes?: string | null
          seat_layout_id?: string | null
          updated_at?: string
        }
        Update: {
          airline_code?: string
          airline_name?: string
          arrival_airport_code?: string
          arrival_city?: string
          arrival_country?: string
          arrival_datetime?: string
          created_at?: string
          departure_airport_code?: string
          departure_city?: string
          departure_country?: string
          departure_datetime?: string
          direction?: string
          flight_number?: string
          id?: string
          leg_order?: number
          notes?: string | null
          seat_layout_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "flights_seat_layout_id_fkey"
            columns: ["seat_layout_id"]
            isOneToOne: false
            referencedRelation: "seat_layouts"
            referencedColumns: ["id"]
          },
        ]
      }
      page_views: {
        Row: {
          id: string
          user_id: string
          page_path: string
          viewed_at: string
        }
        Insert: {
          id?: string
          user_id: string
          page_path: string
          viewed_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          page_path?: string
          viewed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "page_views_user_id_profiles_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          auth0_id: string | null
          avatar_url: string | null
          created_at: string
          display_name: string | null
          email: string | null
          id: string
          updated_at: string
        }
        Insert: {
          auth0_id?: string | null
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          auth0_id?: string | null
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      qa_likes: {
        Row: {
          created_at: string
          id: string
          question_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          question_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          question_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "qa_likes_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "qa_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "qa_likes_user_id_profiles_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      qa_poll_options: {
        Row: {
          id: string
          poll_id: string
          sort_order: number
          text: string
        }
        Insert: {
          id?: string
          poll_id: string
          sort_order?: number
          text: string
        }
        Update: {
          id?: string
          poll_id?: string
          sort_order?: number
          text?: string
        }
        Relationships: [
          {
            foreignKeyName: "qa_poll_options_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "qa_polls"
            referencedColumns: ["id"]
          },
        ]
      }
      qa_poll_votes: {
        Row: {
          created_at: string
          id: string
          poll_option_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          poll_option_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          poll_option_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "qa_poll_votes_poll_option_id_fkey"
            columns: ["poll_option_id"]
            isOneToOne: false
            referencedRelation: "qa_poll_options"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "qa_poll_votes_user_id_profiles_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      qa_polls: {
        Row: {
          created_at: string
          created_by: string
          id: string
          question: string
        }
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          question: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          question?: string
        }
        Relationships: [
          {
            foreignKeyName: "qa_polls_created_by_profiles_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      qa_questions: {
        Row: {
          author_id: string
          content: string
          created_at: string
          id: string
          is_anonymous: boolean
          is_pinned: boolean
        }
        Insert: {
          author_id: string
          content: string
          created_at?: string
          id?: string
          is_anonymous?: boolean
          is_pinned?: boolean
        }
        Update: {
          author_id?: string
          content?: string
          created_at?: string
          id?: string
          is_anonymous?: boolean
          is_pinned?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "qa_questions_author_id_profiles_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      qa_replies: {
        Row: {
          author_id: string
          content: string
          created_at: string
          id: string
          parent_reply_id: string | null
          question_id: string
        }
        Insert: {
          author_id: string
          content: string
          created_at?: string
          id?: string
          parent_reply_id?: string | null
          question_id: string
        }
        Update: {
          author_id?: string
          content?: string
          created_at?: string
          id?: string
          parent_reply_id?: string | null
          question_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "qa_replies_author_id_profiles_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "qa_replies_parent_reply_id_fkey"
            columns: ["parent_reply_id"]
            isOneToOne: false
            referencedRelation: "qa_replies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "qa_replies_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "qa_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      schedule_item_images: {
        Row: {
          created_at: string
          id: string
          image_url: string
          schedule_item_id: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          id?: string
          image_url: string
          schedule_item_id: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string
          schedule_item_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "schedule_item_images_schedule_item_id_fkey"
            columns: ["schedule_item_id"]
            isOneToOne: false
            referencedRelation: "schedule_items"
            referencedColumns: ["id"]
          },
        ]
      }
      schedule_items: {
        Row: {
          created_at: string
          day_number: number
          description: string | null
          id: string
          location: string | null
          notes: string | null
          sort_order: number
          time_block: string
          time_range: string | null
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          day_number: number
          description?: string | null
          id?: string
          location?: string | null
          notes?: string | null
          sort_order?: number
          time_block: string
          time_range?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          day_number?: number
          description?: string | null
          id?: string
          location?: string | null
          notes?: string | null
          sort_order?: number
          time_block?: string
          time_range?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      seat_layouts: {
        Row: {
          columns: string[]
          created_at: string
          id: string
          name: string
          rows: number
          updated_at: string
        }
        Insert: {
          columns?: string[]
          created_at?: string
          id?: string
          name: string
          rows?: number
          updated_at?: string
        }
        Update: {
          columns?: string[]
          created_at?: string
          id?: string
          name?: string
          rows?: number
          updated_at?: string
        }
        Relationships: []
      }
      seats: {
        Row: {
          column_label: string
          created_at: string
          id: string
          is_available: boolean
          is_disabled: boolean
          layout_id: string
          price_tier: string | null
          row_number: number
          seat_label: string
          seat_type: string
          updated_at: string
        }
        Insert: {
          column_label: string
          created_at?: string
          id?: string
          is_available?: boolean
          is_disabled?: boolean
          layout_id: string
          price_tier?: string | null
          row_number: number
          seat_label: string
          seat_type?: string
          updated_at?: string
        }
        Update: {
          column_label?: string
          created_at?: string
          id?: string
          is_available?: boolean
          is_disabled?: boolean
          layout_id?: string
          price_tier?: string | null
          row_number?: number
          seat_label?: string
          seat_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "seats_layout_id_fkey"
            columns: ["layout_id"]
            isOneToOne: false
            referencedRelation: "seat_layouts"
            referencedColumns: ["id"]
          },
        ]
      }
      user_allocations: {
        Row: {
          id: string
          user_id: string
          outbound_flight_id: string | null
          return_flight_id: string | null
          bus_number: string | null
          hotel_room_number: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          outbound_flight_id?: string | null
          return_flight_id?: string | null
          bus_number?: string | null
          hotel_room_number?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          outbound_flight_id?: string | null
          return_flight_id?: string | null
          bus_number?: string | null
          hotel_room_number?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_allocations_user_id_profiles_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_allocations_outbound_flight_id_fkey"
            columns: ["outbound_flight_id"]
            isOneToOne: false
            referencedRelation: "flights"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_allocations_return_flight_id_fkey"
            columns: ["return_flight_id"]
            isOneToOne: false
            referencedRelation: "flights"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_submissions: {
        Row: {
          id: string
          user_id: string
          passport_status: boolean
          visa_status: boolean
          dietary_notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          passport_status?: boolean
          visa_status?: boolean
          dietary_notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          passport_status?: boolean
          visa_status?: boolean
          dietary_notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_submissions_user_id_profiles_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends { Insert: infer I }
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
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends { Update: infer U }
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
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
