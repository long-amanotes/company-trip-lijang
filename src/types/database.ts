export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "12";
  };
  public: {
    Tables: {
      landing_media: {
        Row: {
          id: string;
          type: string;
          image_url: string;
          storage_path: string;
          title: string | null;
          sort_order: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          type: string;
          image_url: string;
          storage_path: string;
          title?: string | null;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          type?: string;
          image_url?: string;
          storage_path?: string;
          title?: string | null;
          sort_order?: number;
          is_active?: boolean;
          updated_at?: string;
        };
      };
      profiles: {
        Row: {
          id: string;
          auth0_id: string | null;
          email: string;
          display_name: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          auth0_id?: string | null;
          email: string;
          display_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          auth0_id?: string | null;
          email?: string;
          display_name?: string | null;
          avatar_url?: string | null;
          updated_at?: string;
        };
      };
      user_roles: {
        Row: {
          id: string;
          user_id: string;
          role: "user" | "admin";
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          role?: "user" | "admin";
          created_at?: string;
        };
        Update: {
          role?: "user" | "admin";
        };
      };
      user_allocations: {
        Row: {
          id: string;
          user_id: string;
          outbound_flight_id: string | null;
          return_flight_id: string | null;
          bus_number: string | null;
          hotel_room_number: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          outbound_flight_id?: string | null;
          return_flight_id?: string | null;
          bus_number?: string | null;
          hotel_room_number?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          outbound_flight_id?: string | null;
          return_flight_id?: string | null;
          bus_number?: string | null;
          hotel_room_number?: string | null;
          updated_at?: string;
        };
      };
      user_submissions: {
        Row: {
          id: string;
          user_id: string;
          passport_status: string | null;
          visa_status: string | null;
          required_documents_status: string | null;
          notes: string | null;
          dietary_notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          passport_status?: string | null;
          visa_status?: string | null;
          required_documents_status?: string | null;
          notes?: string | null;
          dietary_notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          passport_status?: string | null;
          visa_status?: string | null;
          required_documents_status?: string | null;
          notes?: string | null;
          dietary_notes?: string | null;
          updated_at?: string;
        };
      };
      page_views: {
        Row: {
          id: string;
          user_id: string | null;
          page_path: string;
          viewed_at: string;
          metadata: Json;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          page_path: string;
          viewed_at?: string;
          metadata?: Json;
        };
        Update: {
          page_path?: string;
          metadata?: Json;
        };
      };
      flights: {
        Row: {
          id: string;
          code: string;
          direction: "departure" | "return";
          origin_airport: string;
          destination_airport: string;
          airline: string | null;
          departure_time: string;
          arrival_time: string;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          direction: "departure" | "return";
          origin_airport: string;
          destination_airport: string;
          airline?: string | null;
          departure_time: string;
          arrival_time: string;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          code?: string;
          direction?: "departure" | "return";
          origin_airport?: string;
          destination_airport?: string;
          airline?: string | null;
          departure_time?: string;
          arrival_time?: string;
          notes?: string | null;
          updated_at?: string;
        };
      };
      schedule_items: {
        Row: {
          id: string;
          day_number: number;
          time_block: "morning" | "afternoon" | "evening";
          title: string;
          location: string | null;
          time_range: string | null;
          description: string | null;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          day_number: number;
          time_block: "morning" | "afternoon" | "evening";
          title: string;
          location?: string | null;
          time_range?: string | null;
          description?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          day_number?: number;
          time_block?: "morning" | "afternoon" | "evening";
          title?: string;
          location?: string | null;
          time_range?: string | null;
          description?: string | null;
          sort_order?: number;
          updated_at?: string;
        };
      };
      schedule_item_images: {
        Row: {
          id: string;
          schedule_item_id: string;
          image_url: string;
          sort_order: number;
          source_type: "admin" | "fallback";
          created_at: string;
        };
        Insert: {
          id?: string;
          schedule_item_id: string;
          image_url: string;
          sort_order?: number;
          source_type?: "admin" | "fallback";
          created_at?: string;
        };
        Update: {
          image_url?: string;
          sort_order?: number;
          source_type?: "admin" | "fallback";
        };
      };
      content_blocks: {
        Row: {
          id: string;
          slug: string;
          title: string;
          content_markdown: string;
          sort_order: number;
          created_at: string;
          updated_at: string;
          category: string;
          is_published: boolean;
        };
        Insert: {
          id?: string;
          slug: string;
          title: string;
          content_markdown: string;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
          category?: string;
          is_published?: boolean;
        };
        Update: {
          slug?: string;
          title?: string;
          content_markdown?: string;
          sort_order?: number;
          updated_at?: string;
          category?: string;
          is_published?: boolean;
        };
      };
      announcements: {
        Row: {
          id: string;
          title: string;
          content: string;
          severity: "info" | "warning" | "critical";
          is_pinned: boolean;
          is_public: boolean;
          expires_at: string | null;
          published_at: string;
          created_at: string;
          updated_at: string;
          active_from: string;
          updated_by: string | null;
        };
        Insert: {
          id?: string;
          title: string;
          content: string;
          severity?: "info" | "warning" | "critical";
          is_pinned?: boolean;
          is_public?: boolean;
          expires_at?: string | null;
          published_at?: string;
          created_at?: string;
          updated_at?: string;
          active_from?: string;
          updated_by?: string | null;
        };
        Update: {
          title?: string;
          content?: string;
          severity?: "info" | "warning" | "critical";
          is_pinned?: boolean;
          is_public?: boolean;
          expires_at?: string | null;
          published_at?: string;
          updated_at?: string;
          active_from?: string;
          updated_by?: string | null;
        };
      };
      posts: {
        Row: {
          id: string;
          author_id: string;
          post_type: "normal" | "announcement" | "system" | "photo";
          title: string | null;
          content: string;
          visibility: "authenticated" | "admin";
          is_pinned: boolean;
          pin_priority: number;
          status: "draft" | "published" | "archived";
          published_at: string | null;
          legacy_announcement_id: string | null;
          media_urls: string[];
          mentions: string[];
          checkin_location: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          author_id: string;
          post_type?: "normal" | "announcement" | "system" | "photo";
          title?: string | null;
          content: string;
          visibility?: "authenticated" | "admin";
          is_pinned?: boolean;
          pin_priority?: number;
          status?: "draft" | "published" | "archived";
          published_at?: string | null;
          legacy_announcement_id?: string | null;
          media_urls?: string[];
          mentions?: string[];
          checkin_location?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          post_type?: "normal" | "announcement" | "system" | "photo";
          title?: string | null;
          content?: string;
          visibility?: "authenticated" | "admin";
          is_pinned?: boolean;
          pin_priority?: number;
          status?: "draft" | "published" | "archived";
          published_at?: string | null;
          legacy_announcement_id?: string | null;
          media_urls?: string[];
          mentions?: string[];
          checkin_location?: string | null;
          updated_at?: string;
        };
      };
      post_media: {
        Row: {
          id: string;
          post_id: string;
          media_type: "image";
          media_url: string;
          thumbnail_url: string | null;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          post_id: string;
          media_type?: "image";
          media_url: string;
          thumbnail_url?: string | null;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          media_type?: "image";
          media_url?: string;
          thumbnail_url?: string | null;
          sort_order?: number;
        };
      };
      post_comments: {
        Row: {
          id: string;
          post_id: string;
          author_id: string;
          parent_comment_id: string | null;
          content: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          post_id: string;
          author_id: string;
          parent_comment_id?: string | null;
          content: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          content?: string;
          updated_at?: string;
        };
      };
      post_reactions: {
        Row: {
          id: string;
          post_id: string;
          user_id: string;
          reaction_type: "like" | "love" | "haha";
          created_at: string;
        };
        Insert: {
          id?: string;
          post_id: string;
          user_id: string;
          reaction_type?: "like" | "love" | "haha";
          created_at?: string;
        };
        Update: {
          reaction_type?: "like" | "love" | "haha";
        };
      };
      comments: {
        Row: {
          id: string;
          post_id: string;
          parent_comment_id: string | null;
          author_id: string;
          content: string;
          depth: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          post_id: string;
          parent_comment_id?: string | null;
          author_id: string;
          content: string;
          depth?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          content?: string;
          updated_at?: string;
        };
      };
      reactions: {
        Row: {
          id: string;
          post_id: string;
          user_id: string;
          reaction_type: "like" | "love" | "haha";
          created_at: string;
        };
        Insert: {
          id?: string;
          post_id: string;
          user_id: string;
          reaction_type: "like" | "love" | "haha";
          created_at?: string;
        };
        Update: {
          reaction_type?: "like" | "love" | "haha";
        };
      };
      qa_questions: {
        Row: {
          id: string;
          author_id: string | null;
          guest_email: string | null;
          guest_name: string | null;
          content: string;
          is_anonymous: boolean;
          is_pinned: boolean;
          is_public: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          author_id?: string | null;
          guest_email?: string | null;
          guest_name?: string | null;
          content: string;
          is_anonymous?: boolean;
          is_pinned?: boolean;
          is_public?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          content?: string;
          is_anonymous?: boolean;
          is_pinned?: boolean;
          is_public?: boolean;
          updated_at?: string;
        };
      };
      qa_replies: {
        Row: {
          id: string;
          question_id: string;
          parent_reply_id: string | null;
          author_id: string;
          content: string;
          depth: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          question_id: string;
          parent_reply_id?: string | null;
          author_id: string;
          content: string;
          depth?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          content?: string;
          updated_at?: string;
        };
      };
      qa_likes: {
        Row: {
          id: string;
          question_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          question_id: string;
          user_id: string;
          created_at?: string;
        };
        Update: Record<string, never>;
      };
      qa_polls: {
        Row: {
          id: string;
          question: string;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          question: string;
          created_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          question?: string;
          updated_at?: string;
        };
      };
      qa_poll_options: {
        Row: {
          id: string;
          poll_id: string;
          text: string;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          poll_id: string;
          text: string;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          text?: string;
          sort_order?: number;
        };
      };
      qa_poll_votes: {
        Row: {
          id: string;
          poll_option_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          poll_option_id: string;
          user_id: string;
          created_at?: string;
        };
        Update: Record<string, never>;
      };
      external_qa_question_map: {
        Row: {
          id: string;
          source: string;
          source_event_uuid: string;
          source_question_id: string;
          qa_question_id: string;
          source_payload: Json;
          imported_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          source: string;
          source_event_uuid: string;
          source_question_id: string;
          qa_question_id: string;
          source_payload?: Json;
          imported_at?: string;
          updated_at?: string;
        };
        Update: {
          source?: string;
          source_event_uuid?: string;
          source_question_id?: string;
          qa_question_id?: string;
          source_payload?: Json;
          updated_at?: string;
        };
      };
      external_qa_reply_map: {
        Row: {
          id: string;
          source: string;
          source_event_uuid: string;
          source_reply_id: string;
          source_question_id: string;
          qa_question_id: string;
          qa_reply_id: string | null;
          source_payload: Json;
          imported_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          source: string;
          source_event_uuid: string;
          source_reply_id: string;
          source_question_id: string;
          qa_question_id: string;
          qa_reply_id?: string | null;
          source_payload?: Json;
          imported_at?: string;
          updated_at?: string;
        };
        Update: {
          source?: string;
          source_event_uuid?: string;
          source_reply_id?: string;
          source_question_id?: string;
          qa_question_id?: string;
          qa_reply_id?: string | null;
          source_payload?: Json;
          updated_at?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      app_role: "user" | "admin";
      flight_direction: "departure" | "return";
      time_block: "morning" | "afternoon" | "evening";
      announcement_severity: "info" | "warning" | "critical";
      reaction_type: "like" | "love" | "haha";
      image_source: "admin" | "fallback";
    };
    CompositeTypes: Record<string, never>;
  };
};
