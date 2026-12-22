export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "17.2";
  };
  public: {
    Tables: {
      abuse_reports: {
        Row: {
          category: string;
          created_at: string;
          details: string;
          id: number;
          reference_id: string;
          reporter_email: string;
          reporter_user_id: string | null;
          status: string;
          target_ref: string | null;
        };
        Insert: {
          category: string;
          created_at?: string;
          details: string;
          id?: never;
          reference_id: string;
          reporter_email: string;
          reporter_user_id?: string | null;
          status?: string;
          target_ref?: string | null;
        };
        Update: {
          category?: string;
          created_at?: string;
          details?: string;
          id?: never;
          reference_id?: string;
          reporter_email?: string;
          reporter_user_id?: string | null;
          status?: string;
          target_ref?: string | null;
        };
        Relationships: [];
      };
      blog_posts: {
        Row: {
          author_name: string;
          author_slug: string;
          category: string;
          cluster: string;
          excerpt: string;
          published_at: string;
          read_time: string;
          sections: NonNullable<Json>;
          slug: string;
          status: string;
          tags: string[];
          title: string;
          updated_at: string;
        };
        Insert: {
          author_name?: string;
          author_slug?: string;
          category: string;
          cluster: string;
          excerpt: string;
          published_at: string;
          read_time: string;
          sections?: NonNullable<Json>;
          slug: string;
          status: string;
          tags?: string[];
          title: string;
          updated_at?: string;
        };
        Update: {
          author_name?: string;
          author_slug?: string;
          category?: string;
          cluster?: string;
          excerpt?: string;
          published_at?: string;
          read_time?: string;
          sections?: NonNullable<Json>;
          slug?: string;
          status?: string;
          tags?: string[];
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      email_logs: {
        Row: {
          created_at: string;
          delivery_status: string;
          id: number;
          provider_message_id: string | null;
          recipient_email: string;
          subject: string;
          template_key: string;
          user_id: string | null;
        };
        Insert: {
          created_at?: string;
          delivery_status: string;
          id?: never;
          provider_message_id?: string | null;
          recipient_email: string;
          subject: string;
          template_key: string;
          user_id?: string | null;
        };
        Update: {
          created_at?: string;
          delivery_status?: string;
          id?: never;
          provider_message_id?: string | null;
          recipient_email?: string;
          subject?: string;
          template_key?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
      feature_flags: {
        Row: {
          description: string;
          enabled: boolean;
          key: string;
          updated_at: string;
        };
        Insert: {
          description: string;
          enabled?: boolean;
          key: string;
          updated_at?: string;
        };
        Update: {
          description?: string;
          enabled?: boolean;
          key?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      invoices: {
        Row: {
          currency: string;
          id: number;
          invoice_number: string;
          issued_at: string;
          payment_id: number;
          subtotal: number;
          tax_amount: number;
          total: number;
          user_id: string;
        };
        Insert: {
          currency?: string;
          id?: never;
          invoice_number: string;
          issued_at?: string;
          payment_id: number;
          subtotal: number;
          tax_amount?: number;
          total: number;
          user_id: string;
        };
        Update: {
          currency?: string;
          id?: never;
          invoice_number?: string;
          issued_at?: string;
          payment_id?: number;
          subtotal?: number;
          tax_amount?: number;
          total?: number;
          user_id?: string;
        };
        Relationships: [];
      };
      payments: {
        Row: {
          amount: number;
          created_at: string;
          currency: string;
          id: number;
          plan_id: string | null;
          razorpay_order_id: string | null;
          razorpay_payment_id: string | null;
          status: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          amount: number;
          created_at?: string;
          currency?: string;
          id?: never;
          plan_id?: string | null;
          razorpay_order_id?: string | null;
          razorpay_payment_id?: string | null;
          status: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          amount?: number;
          created_at?: string;
          currency?: string;
          id?: never;
          plan_id?: string | null;
          razorpay_order_id?: string | null;
          razorpay_payment_id?: string | null;
          status?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      plans: {
        Row: {
          badge: string;
          created_at: string;
          features: NonNullable<Json>;
          id: string;
          max_duration_seconds: number;
          max_file_bytes: number;
          monthly_seconds_limit: number;
          name: string;
          price_inr_paise: number | null;
          price_usd_cents: number | null;
          status: string;
          watermark_free: boolean;
        };
        Insert: {
          badge: string;
          created_at?: string;
          features?: NonNullable<Json>;
          id: string;
          max_duration_seconds: number;
          max_file_bytes: number;
          monthly_seconds_limit: number;
          name: string;
          price_inr_paise?: number | null;
          price_usd_cents?: number | null;
          status: string;
          watermark_free?: boolean;
        };
        Update: {
          badge?: string;
          created_at?: string;
          features?: NonNullable<Json>;
          id?: string;
          max_duration_seconds?: number;
          max_file_bytes?: number;
          monthly_seconds_limit?: number;
          name?: string;
          price_inr_paise?: number | null;
          price_usd_cents?: number | null;
          status?: string;
          watermark_free?: boolean;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          created_at: string;
          default_language: string;
          default_mode: string;
          display_name: string | null;
          email: string | null;
          email_marketing_opt_in: boolean;
          id: string;
          onboarding_completed_at: string | null;
          product_notifications_opt_in: boolean;
          soft_deleted_at: string | null;
          updated_at: string;
        };
        Insert: {
          avatar_url?: string | null;
          created_at?: string;
          default_language?: string;
          default_mode?: string;
          display_name?: string | null;
          email?: string | null;
          email_marketing_opt_in?: boolean;
          id: string;
          onboarding_completed_at?: string | null;
          product_notifications_opt_in?: boolean;
          soft_deleted_at?: string | null;
          updated_at?: string;
        };
        Update: {
          avatar_url?: string | null;
          created_at?: string;
          default_language?: string;
          default_mode?: string;
          display_name?: string | null;
          email?: string | null;
          email_marketing_opt_in?: boolean;
          id?: string;
          onboarding_completed_at?: string | null;
          product_notifications_opt_in?: boolean;
          soft_deleted_at?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      projects: {
        Row: {
          aspect_ratio: string | null;
          caption_count: number;
          captions: NonNullable<Json>;
          created_at: string;
          deleted_at: string | null;
          duration_seconds: number;
          export_storage_path: string | null;
          grouping_config: NonNullable<Json>;
          id: string;
          language_code: string;
          mode: string;
          source_filename: string;
          style_config: NonNullable<Json>;
          title: string;
          updated_at: string;
          user_id: string;
          word_count: number;
          words: NonNullable<Json>;
        };
        Insert: {
          aspect_ratio?: string | null;
          caption_count?: number;
          captions?: NonNullable<Json>;
          created_at?: string;
          deleted_at?: string | null;
          duration_seconds?: number;
          export_storage_path?: string | null;
          grouping_config?: NonNullable<Json>;
          id?: string;
          language_code?: string;
          mode?: string;
          source_filename: string;
          style_config?: NonNullable<Json>;
          title: string;
          updated_at?: string;
          user_id: string;
          word_count?: number;
          words?: NonNullable<Json>;
        };
        Update: {
          aspect_ratio?: string | null;
          caption_count?: number;
          captions?: NonNullable<Json>;
          created_at?: string;
          deleted_at?: string | null;
          duration_seconds?: number;
          export_storage_path?: string | null;
          grouping_config?: NonNullable<Json>;
          id?: string;
          language_code?: string;
          mode?: string;
          source_filename?: string;
          style_config?: NonNullable<Json>;
          title?: string;
          updated_at?: string;
          user_id?: string;
          word_count?: number;
          words?: NonNullable<Json>;
        };
        Relationships: [];
      };
      subscriptions: {
        Row: {
          billing_interval: string;
          cancel_at_period_end: boolean;
          created_at: string;
          current_period_end: string;
          current_period_start: string;
          id: number;
          plan_id: string;
          razorpay_subscription_id: string | null;
          status: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          billing_interval?: string;
          cancel_at_period_end?: boolean;
          created_at?: string;
          current_period_end?: string;
          current_period_start?: string;
          id?: never;
          plan_id: string;
          razorpay_subscription_id?: string | null;
          status?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          billing_interval?: string;
          cancel_at_period_end?: boolean;
          created_at?: string;
          current_period_end?: string;
          current_period_start?: string;
          id?: never;
          plan_id?: string;
          razorpay_subscription_id?: string | null;
          status?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      support_tickets: {
        Row: {
          admin_note: string | null;
          created_at: string;
          email: string;
          id: number;
          message: string;
          name: string;
          order_ref: string | null;
          reference_id: string;
          status: string;
          topic: string;
          updated_at: string;
          user_id: string | null;
        };
        Insert: {
          admin_note?: string | null;
          created_at?: string;
          email: string;
          id?: never;
          message: string;
          name: string;
          order_ref?: string | null;
          reference_id: string;
          status?: string;
          topic: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          admin_note?: string | null;
          created_at?: string;
          email?: string;
          id?: never;
          message?: string;
          name?: string;
          order_ref?: string | null;
          reference_id?: string;
          status?: string;
          topic?: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
      transcription_jobs: {
        Row: {
          audio_seconds: number;
          chunk_index: number;
          created_at: string;
          error_message: string | null;
          estimated_cost_inr: number;
          id: number;
          is_mock: boolean;
          language_code: string;
          latency_ms: number | null;
          mode: string;
          project_id: string | null;
          status: string;
          user_id: string | null;
        };
        Insert: {
          audio_seconds?: number;
          chunk_index?: number;
          created_at?: string;
          error_message?: string | null;
          estimated_cost_inr?: number;
          id?: never;
          is_mock?: boolean;
          language_code?: string;
          latency_ms?: number | null;
          mode?: string;
          project_id?: string | null;
          status?: string;
          user_id?: string | null;
        };
        Update: {
          audio_seconds?: number;
          chunk_index?: number;
          created_at?: string;
          error_message?: string | null;
          estimated_cost_inr?: number;
          id?: never;
          is_mock?: boolean;
          language_code?: string;
          latency_ms?: number | null;
          mode?: string;
          project_id?: string | null;
          status?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
      usage_ledger: {
        Row: {
          created_at: string;
          delta_seconds: number;
          id: number;
          job_id: number | null;
          reason: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          delta_seconds: number;
          id?: never;
          job_id?: number | null;
          reason: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          delta_seconds?: number;
          id?: never;
          job_id?: number | null;
          reason?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      webhook_events: {
        Row: {
          event_id: string;
          event_type: string;
          id: number;
          payload: NonNullable<Json>;
          processed_at: string;
          provider: string;
        };
        Insert: {
          event_id: string;
          event_type: string;
          id?: never;
          payload?: NonNullable<Json>;
          processed_at?: string;
          provider?: string;
        };
        Update: {
          event_id?: string;
          event_type?: string;
          id?: never;
          payload?: NonNullable<Json>;
          processed_at?: string;
          provider?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
