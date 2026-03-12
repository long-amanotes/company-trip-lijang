export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      announcements: {
        Row: {
          active_from: string | null
          content: string
          created_at: string
          expires_at: string | null
          id: string
          is_pinned: boolean
          is_public: boolean
          published_at: string
          severity: Database["public"]["Enums"]["announcement_severity"]
          source_post_id: string | null
          title: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          active_from?: string | null
          content: string
          created_at?: string
          expires_at?: string | null
          id?: string
          is_pinned?: boolean
          is_public?: boolean
          published_at?: string
          severity?: Database["public"]["Enums"]["announcement_severity"]
          source_post_id?: string | null
          title: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          active_from?: string | null
          content?: string
          created_at?: string
          expires_at?: string | null
          id?: string
          is_pinned?: boolean
          is_public?: boolean
          published_at?: string
          severity?: Database["public"]["Enums"]["announcement_severity"]
          source_post_id?: string | null
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "announcements_source_post_id_fkey"
            columns: ["source_post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "announcements_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      comments: {
        Row: {
          author_id: string
          content: string
          created_at: string
          depth: number
          id: string
          parent_comment_id: string | null
          post_id: string
          updated_at: string
        }
        Insert: {
          author_id: string
          content: string
          created_at?: string
          depth?: number
          id?: string
          parent_comment_id?: string | null
          post_id: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          content?: string
          created_at?: string
          depth?: number
          id?: string
          parent_comment_id?: string | null
          post_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_parent_comment_id_fkey"
            columns: ["parent_comment_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      contacts: {
        Row: {
          created_at: string
          email: string | null
          id: string
          is_active: boolean
          is_hotline: boolean
          name: string
          notes: string | null
          phone: string
          role: string | null
          updated_at: string
          whatsapp_url: string | null
        }
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          is_active?: boolean
          is_hotline?: boolean
          name: string
          notes?: string | null
          phone: string
          role?: string | null
          updated_at?: string
          whatsapp_url?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          is_active?: boolean
          is_hotline?: boolean
          name?: string
          notes?: string | null
          phone?: string
          role?: string | null
          updated_at?: string
          whatsapp_url?: string | null
        }
        Relationships: []
      }
      content_blocks: {
        Row: {
          category: string | null
          content_markdown: string
          content_rich_text: Json | null
          created_at: string
          id: string
          is_published: boolean | null
          slug: string
          sort_order: number
          title: string
          updated_at: string
        }
        Insert: {
          category?: string | null
          content_markdown: string
          content_rich_text?: Json | null
          created_at?: string
          id?: string
          is_published?: boolean | null
          slug: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          content_markdown?: string
          content_rich_text?: Json | null
          created_at?: string
          id?: string
          is_published?: boolean | null
          slug?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      external_qa_question_map: {
        Row: {
          id: string
          imported_at: string
          qa_question_id: string
          source: string
          source_event_uuid: string
          source_payload: Json
          source_question_id: string
          updated_at: string
        }
        Insert: {
          id?: string
          imported_at?: string
          qa_question_id: string
          source: string
          source_event_uuid: string
          source_payload?: Json
          source_question_id: string
          updated_at?: string
        }
        Update: {
          id?: string
          imported_at?: string
          qa_question_id?: string
          source?: string
          source_event_uuid?: string
          source_payload?: Json
          source_question_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "external_qa_question_map_qa_question_id_fkey"
            columns: ["qa_question_id"]
            isOneToOne: false
            referencedRelation: "qa_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      external_qa_reply_map: {
        Row: {
          id: string
          imported_at: string
          qa_question_id: string
          qa_reply_id: string | null
          source: string
          source_event_uuid: string
          source_payload: Json
          source_question_id: string
          source_reply_id: string
          updated_at: string
        }
        Insert: {
          id?: string
          imported_at?: string
          qa_question_id: string
          qa_reply_id?: string | null
          source: string
          source_event_uuid: string
          source_payload?: Json
          source_question_id: string
          source_reply_id: string
          updated_at?: string
        }
        Update: {
          id?: string
          imported_at?: string
          qa_question_id?: string
          qa_reply_id?: string | null
          source?: string
          source_event_uuid?: string
          source_payload?: Json
          source_question_id?: string
          source_reply_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "external_qa_reply_map_qa_question_id_fkey"
            columns: ["qa_question_id"]
            isOneToOne: false
            referencedRelation: "qa_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "external_qa_reply_map_qa_reply_id_fkey"
            columns: ["qa_reply_id"]
            isOneToOne: false
            referencedRelation: "qa_replies"
            referencedColumns: ["id"]
          },
        ]
      }
      flights: {
        Row: {
          airline: string | null
          arrival_gate: string | null
          arrival_terminal: string | null
          arrival_time: string
          baggage_info: string | null
          boarding_time: string | null
          code: string
          created_at: string
          departure_gate: string | null
          departure_terminal: string | null
          departure_time: string
          destination_airport: string
          direction: Database["public"]["Enums"]["flight_direction"]
          duration_minutes: number | null
          id: string
          notes: string | null
          origin_airport: string
          seat_map_url: string | null
          seat_number: string | null
          updated_at: string
        }
        Insert: {
          airline?: string | null
          arrival_gate?: string | null
          arrival_terminal?: string | null
          arrival_time: string
          baggage_info?: string | null
          boarding_time?: string | null
          code: string
          created_at?: string
          departure_gate?: string | null
          departure_terminal?: string | null
          departure_time: string
          destination_airport: string
          direction: Database["public"]["Enums"]["flight_direction"]
          duration_minutes?: number | null
          id?: string
          notes?: string | null
          origin_airport: string
          seat_map_url?: string | null
          seat_number?: string | null
          updated_at?: string
        }
        Update: {
          airline?: string | null
          arrival_gate?: string | null
          arrival_terminal?: string | null
          arrival_time?: string
          baggage_info?: string | null
          boarding_time?: string | null
          code?: string
          created_at?: string
          departure_gate?: string | null
          departure_terminal?: string | null
          departure_time?: string
          destination_airport?: string
          direction?: Database["public"]["Enums"]["flight_direction"]
          duration_minutes?: number | null
          id?: string
          notes?: string | null
          origin_airport?: string
          seat_map_url?: string | null
          seat_number?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      journey_items: {
        Row: {
          admin_notes: string | null
          created_at: string
          ends_at: string | null
          flight_id: string | null
          from_location_id: string | null
          id: string
          is_highlight: boolean
          is_visible: boolean
          journey_version_id: string
          metadata_json: Json
          notes: string | null
          primary_contact_id: string | null
          primary_location_id: string | null
          schedule_item_id: string | null
          sort_order: number
          starts_at: string | null
          subtitle: string | null
          title: string
          to_location_id: string | null
          transport_mode: Database["public"]["Enums"]["transport_mode"] | null
          trip_day: number | null
          type: Database["public"]["Enums"]["journey_item_type"]
          updated_at: string
        }
        Insert: {
          admin_notes?: string | null
          created_at?: string
          ends_at?: string | null
          flight_id?: string | null
          from_location_id?: string | null
          id?: string
          is_highlight?: boolean
          is_visible?: boolean
          journey_version_id: string
          metadata_json?: Json
          notes?: string | null
          primary_contact_id?: string | null
          primary_location_id?: string | null
          schedule_item_id?: string | null
          sort_order?: number
          starts_at?: string | null
          subtitle?: string | null
          title: string
          to_location_id?: string | null
          transport_mode?: Database["public"]["Enums"]["transport_mode"] | null
          trip_day?: number | null
          type: Database["public"]["Enums"]["journey_item_type"]
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          ends_at?: string | null
          flight_id?: string | null
          from_location_id?: string | null
          id?: string
          is_highlight?: boolean
          is_visible?: boolean
          journey_version_id?: string
          metadata_json?: Json
          notes?: string | null
          primary_contact_id?: string | null
          primary_location_id?: string | null
          schedule_item_id?: string | null
          sort_order?: number
          starts_at?: string | null
          subtitle?: string | null
          title?: string
          to_location_id?: string | null
          transport_mode?: Database["public"]["Enums"]["transport_mode"] | null
          trip_day?: number | null
          type?: Database["public"]["Enums"]["journey_item_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "journey_items_flight_id_fkey"
            columns: ["flight_id"]
            isOneToOne: false
            referencedRelation: "flights"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journey_items_from_location_id_fkey"
            columns: ["from_location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journey_items_journey_version_id_fkey"
            columns: ["journey_version_id"]
            isOneToOne: false
            referencedRelation: "journey_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journey_items_primary_contact_id_fkey"
            columns: ["primary_contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journey_items_primary_location_id_fkey"
            columns: ["primary_location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journey_items_schedule_item_id_fkey"
            columns: ["schedule_item_id"]
            isOneToOne: false
            referencedRelation: "schedule_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journey_items_to_location_id_fkey"
            columns: ["to_location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
        ]
      }
      journey_versions: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          name: string
          published_at: string | null
          published_by: string | null
          status: Database["public"]["Enums"]["journey_version_status"]
          updated_at: string
          version_number: number
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          published_at?: string | null
          published_by?: string | null
          status?: Database["public"]["Enums"]["journey_version_status"]
          updated_at?: string
          version_number: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          published_at?: string | null
          published_by?: string | null
          status?: Database["public"]["Enums"]["journey_version_status"]
          updated_at?: string
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "journey_versions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journey_versions_published_by_fkey"
            columns: ["published_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      landing_media: {
        Row: {
          created_at: string
          id: string
          image_url: string
          is_active: boolean
          sort_order: number
          storage_path: string
          title: string | null
          type: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          image_url: string
          is_active?: boolean
          sort_order?: number
          storage_path: string
          title?: string | null
          type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string
          is_active?: boolean
          sort_order?: number
          storage_path?: string
          title?: string | null
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      locations: {
        Row: {
          address: string | null
          airport_code: string | null
          city: string | null
          country: string | null
          cover_image_url: string | null
          created_at: string
          id: string
          latitude: number | null
          longitude: number | null
          name: string
          short_label: string | null
          type: Database["public"]["Enums"]["location_type"]
          updated_at: string
        }
        Insert: {
          address?: string | null
          airport_code?: string | null
          city?: string | null
          country?: string | null
          cover_image_url?: string | null
          created_at?: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          name: string
          short_label?: string | null
          type?: Database["public"]["Enums"]["location_type"]
          updated_at?: string
        }
        Update: {
          address?: string | null
          airport_code?: string | null
          city?: string | null
          country?: string | null
          cover_image_url?: string | null
          created_at?: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          name?: string
          short_label?: string | null
          type?: Database["public"]["Enums"]["location_type"]
          updated_at?: string
        }
        Relationships: []
      }
      page_views: {
        Row: {
          id: string
          metadata: Json
          page_path: string
          user_id: string | null
          viewed_at: string
        }
        Insert: {
          id?: string
          metadata?: Json
          page_path: string
          user_id?: string | null
          viewed_at?: string
        }
        Update: {
          id?: string
          metadata?: Json
          page_path?: string
          user_id?: string | null
          viewed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "page_views_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      post_comments: {
        Row: {
          author_id: string
          content: string
          created_at: string
          id: string
          parent_comment_id: string | null
          post_id: string
          updated_at: string
        }
        Insert: {
          author_id: string
          content: string
          created_at?: string
          id?: string
          parent_comment_id?: string | null
          post_id: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          content?: string
          created_at?: string
          id?: string
          parent_comment_id?: string | null
          post_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_comments_parent_comment_id_fkey"
            columns: ["parent_comment_id"]
            isOneToOne: false
            referencedRelation: "post_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_media: {
        Row: {
          created_at: string
          id: string
          media_type: string
          media_url: string
          post_id: string
          sort_order: number
          thumbnail_url: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          media_type?: string
          media_url: string
          post_id: string
          sort_order?: number
          thumbnail_url?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          media_type?: string
          media_url?: string
          post_id?: string
          sort_order?: number
          thumbnail_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "post_media_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_reactions: {
        Row: {
          created_at: string
          id: string
          post_id: string
          reaction_type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          post_id: string
          reaction_type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string
          reaction_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_reactions_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_reactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      posts: {
        Row: {
          announcement_severity: Database["public"]["Enums"]["announcement_severity"]
          author_id: string
          checkin_location: string | null
          content: string
          content_rich_text: Json | null
          content_format: Database["public"]["Enums"]["content_format"]
          created_at: string
          id: string
          is_pinned: boolean
          legacy_announcement_id: string | null
          media_urls: string[]
          mentions: string[]
          pin_priority: number
          post_type: string
          public_preview_enabled: boolean
          published_at: string | null
          status: string
          title: string | null
          updated_at: string
          visibility: string
        }
        Insert: {
          announcement_severity?: Database["public"]["Enums"]["announcement_severity"]
          author_id: string
          checkin_location?: string | null
          content: string
          content_rich_text?: Json | null
          content_format?: Database["public"]["Enums"]["content_format"]
          created_at?: string
          id?: string
          is_pinned?: boolean
          legacy_announcement_id?: string | null
          media_urls?: string[]
          mentions?: string[]
          pin_priority?: number
          post_type?: string
          public_preview_enabled?: boolean
          published_at?: string | null
          status?: string
          title?: string | null
          updated_at?: string
          visibility?: string
        }
        Update: {
          announcement_severity?: Database["public"]["Enums"]["announcement_severity"]
          author_id?: string
          checkin_location?: string | null
          content?: string
          content_rich_text?: Json | null
          content_format?: Database["public"]["Enums"]["content_format"]
          created_at?: string
          id?: string
          is_pinned?: boolean
          legacy_announcement_id?: string | null
          media_urls?: string[]
          mentions?: string[]
          pin_priority?: number
          post_type?: string
          public_preview_enabled?: boolean
          published_at?: string | null
          status?: string
          title?: string | null
          updated_at?: string
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_legacy_announcement_id_fkey"
            columns: ["legacy_announcement_id"]
            isOneToOne: false
            referencedRelation: "announcements"
            referencedColumns: ["id"]
          },
        ]
      }
      team_memberships: {
        Row: {
          created_at: string
          id: string
          profile_id: string
          team_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          profile_id: string
          team_id: string
        }
        Update: {
          created_at?: string
          id?: string
          profile_id?: string
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_memberships_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_memberships_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      teams: {
        Row: {
          created_at: string
          handle: string
          id: string
          kind: string
          name: string
          slug: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          handle: string
          id?: string
          kind?: string
          name: string
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          handle?: string
          id?: string
          kind?: string
          name?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      pending_admin_emails: {
        Row: {
          email: string
          created_at: string
          created_by: string | null
        }
        Insert: {
          email: string
          created_at?: string
          created_by?: string | null
        }
        Update: {
          email?: string
          created_at?: string
          created_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pending_admin_emails_created_by_fkey"
            columns: ["created_by"]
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
          email: string
          id: string
          updated_at: string
        }
        Insert: {
          auth0_id?: string | null
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          email: string
          id: string
          updated_at?: string
        }
        Update: {
          auth0_id?: string | null
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          email?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      profile_public_details: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          profile_id: string
          trip_essentials_markdown: string | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          profile_id: string
          trip_essentials_markdown?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          profile_id?: string
          trip_essentials_markdown?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_public_details_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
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
            foreignKeyName: "qa_likes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      qa_poll_options: {
        Row: {
          created_at: string
          id: string
          poll_id: string
          sort_order: number
          text: string
        }
        Insert: {
          created_at?: string
          id?: string
          poll_id: string
          sort_order?: number
          text: string
        }
        Update: {
          created_at?: string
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
            foreignKeyName: "qa_poll_votes_user_id_fkey"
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
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          question: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          question?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "qa_polls_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      qa_questions: {
        Row: {
          author_id: string | null
          content: string
          created_at: string
          guest_email: string | null
          guest_name: string | null
          id: string
          is_anonymous: boolean
          is_pinned: boolean
          is_public: boolean
          updated_at: string
        }
        Insert: {
          author_id?: string | null
          content: string
          created_at?: string
          guest_email?: string | null
          guest_name?: string | null
          id?: string
          is_anonymous?: boolean
          is_pinned?: boolean
          is_public?: boolean
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          content?: string
          created_at?: string
          guest_email?: string | null
          guest_name?: string | null
          id?: string
          is_anonymous?: boolean
          is_pinned?: boolean
          is_public?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "qa_questions_author_id_fkey"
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
          depth: number
          id: string
          parent_reply_id: string | null
          question_id: string
          updated_at: string
        }
        Insert: {
          author_id: string
          content: string
          created_at?: string
          depth?: number
          id?: string
          parent_reply_id?: string | null
          question_id: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          content?: string
          created_at?: string
          depth?: number
          id?: string
          parent_reply_id?: string | null
          question_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "qa_replies_author_id_fkey"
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
      reactions: {
        Row: {
          created_at: string
          id: string
          post_id: string
          reaction_type: Database["public"]["Enums"]["reaction_type"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          post_id: string
          reaction_type: Database["public"]["Enums"]["reaction_type"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string
          reaction_type?: Database["public"]["Enums"]["reaction_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reactions_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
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
          source_type: Database["public"]["Enums"]["image_source"]
        }
        Insert: {
          created_at?: string
          id?: string
          image_url: string
          schedule_item_id: string
          sort_order?: number
          source_type?: Database["public"]["Enums"]["image_source"]
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string
          schedule_item_id?: string
          sort_order?: number
          source_type?: Database["public"]["Enums"]["image_source"]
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
          description_rich_text: Json | null
          id: string
          location: string | null
          sort_order: number
          time_block: Database["public"]["Enums"]["time_block"]
          time_range: string | null
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          day_number: number
          description?: string | null
          description_rich_text?: Json | null
          id?: string
          location?: string | null
          sort_order?: number
          time_block: Database["public"]["Enums"]["time_block"]
          time_range?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          day_number?: number
          description?: string | null
          description_rich_text?: Json | null
          id?: string
          location?: string | null
          sort_order?: number
          time_block?: Database["public"]["Enums"]["time_block"]
          time_range?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_active_views: {
        Row: {
          user_id: string
          page_path: string
          page_label: string | null
          context: Json
          last_seen_at: string
          updated_at: string
        }
        Insert: {
          user_id: string
          page_path: string
          page_label?: string | null
          context?: Json
          last_seen_at?: string
          updated_at?: string
        }
        Update: {
          user_id?: string
          page_path?: string
          page_label?: string | null
          context?: Json
          last_seen_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_active_views_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_allocations: {
        Row: {
          bus_number: string | null
          created_at: string
          hotel_room_number: string | null
          id: string
          outbound_flight_id: string | null
          return_flight_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          bus_number?: string | null
          created_at?: string
          hotel_room_number?: string | null
          id?: string
          outbound_flight_id?: string | null
          return_flight_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          bus_number?: string | null
          created_at?: string
          hotel_room_number?: string | null
          id?: string
          outbound_flight_id?: string | null
          return_flight_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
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
          {
            foreignKeyName: "user_allocations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_submissions: {
        Row: {
          created_at: string
          dietary_notes: string | null
          id: string
          notes: string | null
          passport_status: string | null
          required_documents_status: string | null
          updated_at: string
          user_id: string
          visa_status: string | null
        }
        Insert: {
          created_at?: string
          dietary_notes?: string | null
          id?: string
          notes?: string | null
          passport_status?: string | null
          required_documents_status?: string | null
          updated_at?: string
          user_id: string
          visa_status?: string | null
        }
        Update: {
          created_at?: string
          dietary_notes?: string | null
          id?: string
          notes?: string | null
          passport_status?: string | null
          required_documents_status?: string | null
          updated_at?: string
          user_id?: string
          visa_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_submissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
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
      bootstrap_journey_from_sources: { Args: never; Returns: string }
      ensure_draft_journey_version: { Args: never; Returns: string }
      has_role: {
        Args: {
          p_role: Database["public"]["Enums"]["app_role"]
          p_user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: never; Returns: boolean }
      publish_journey_draft: { Args: never; Returns: string }
    }
    Enums: {
      announcement_severity: "info" | "warning" | "critical"
      app_role: "user" | "admin"
      content_format: "plain_text" | "mrkdwn"
      flight_direction: "departure" | "return"
      image_source: "admin" | "fallback"
      journey_item_type: "flight" | "transfer" | "activity" | "stay" | "note"
      journey_version_status: "draft" | "published" | "archived"
      location_type: "airport" | "hotel" | "attraction" | "pickup" | "other"
      reaction_type: "like" | "love" | "haha"
      time_block: "morning" | "afternoon" | "evening"
      transport_mode: "plane" | "bus" | "car" | "walk" | "other"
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      announcement_severity: ["info", "warning", "critical"],
      app_role: ["user", "admin"],
      content_format: ["plain_text", "mrkdwn"],
      flight_direction: ["departure", "return"],
      image_source: ["admin", "fallback"],
      journey_item_type: ["flight", "transfer", "activity", "stay", "note"],
      journey_version_status: ["draft", "published", "archived"],
      location_type: ["airport", "hotel", "attraction", "pickup", "other"],
      reaction_type: ["like", "love", "haha"],
      time_block: ["morning", "afternoon", "evening"],
      transport_mode: ["plane", "bus", "car", "walk", "other"],
    },
  },
} as const
