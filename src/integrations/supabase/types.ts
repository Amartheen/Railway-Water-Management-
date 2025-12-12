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
      alerts: {
        Row: {
          alert_type: string
          coach_id: string | null
          created_at: string
          id: string
          is_acknowledged: boolean | null
          message: string | null
          train_id: string | null
          water_level: number | null
        }
        Insert: {
          alert_type: string
          coach_id?: string | null
          created_at?: string
          id?: string
          is_acknowledged?: boolean | null
          message?: string | null
          train_id?: string | null
          water_level?: number | null
        }
        Update: {
          alert_type?: string
          coach_id?: string | null
          created_at?: string
          id?: string
          is_acknowledged?: boolean | null
          message?: string | null
          train_id?: string | null
          water_level?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "alerts_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "coaches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alerts_train_id_fkey"
            columns: ["train_id"]
            isOneToOne: false
            referencedRelation: "trains"
            referencedColumns: ["id"]
          },
        ]
      }
      coaches: {
        Row: {
          coach_number: string
          created_at: string
          critical_threshold: number | null
          id: string
          last_updated: string | null
          low_threshold: number | null
          mute_alerts: boolean | null
          train_id: string
          water_level: number | null
        }
        Insert: {
          coach_number: string
          created_at?: string
          critical_threshold?: number | null
          id?: string
          last_updated?: string | null
          low_threshold?: number | null
          mute_alerts?: boolean | null
          train_id: string
          water_level?: number | null
        }
        Update: {
          coach_number?: string
          created_at?: string
          critical_threshold?: number | null
          id?: string
          last_updated?: string | null
          low_threshold?: number | null
          mute_alerts?: boolean | null
          train_id?: string
          water_level?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "coaches_train_id_fkey"
            columns: ["train_id"]
            isOneToOne: false
            referencedRelation: "trains"
            referencedColumns: ["id"]
          },
        ]
      }
      message_templates: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean | null
          name: string
          template: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          template: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          template?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message: string
          recipient: string
          sent_at: string | null
          status: string | null
          template_used: string | null
          type: string
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message: string
          recipient: string
          sent_at?: string | null
          status?: string | null
          template_used?: string | null
          type: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message?: string
          recipient?: string
          sent_at?: string | null
          status?: string | null
          template_used?: string | null
          type?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          id: string
          name: string
          phone: string | null
          station: string | null
          telegram_chat_id: string | null
          train_id: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id: string
          name: string
          phone?: string | null
          station?: string | null
          telegram_chat_id?: string | null
          train_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          name?: string
          phone?: string | null
          station?: string | null
          telegram_chat_id?: string | null
          train_id?: string | null
        }
        Relationships: []
      }
      stations: {
        Row: {
          active_trains: number | null
          code: string
          created_at: string
          id: string
          name: string
          station_master_id: string | null
          total_platforms: number | null
        }
        Insert: {
          active_trains?: number | null
          code: string
          created_at?: string
          id?: string
          name: string
          station_master_id?: string | null
          total_platforms?: number | null
        }
        Update: {
          active_trains?: number | null
          code?: string
          created_at?: string
          id?: string
          name?: string
          station_master_id?: string | null
          total_platforms?: number | null
        }
        Relationships: []
      }
      telemetry: {
        Row: {
          avg_speed: number | null
          coach_id: string | null
          distance_delta: number | null
          fuel_status: string | null
          id: string
          speed: number | null
          time_on_track: number | null
          timestamp: string
          train_id: string | null
          water_level: number | null
        }
        Insert: {
          avg_speed?: number | null
          coach_id?: string | null
          distance_delta?: number | null
          fuel_status?: string | null
          id?: string
          speed?: number | null
          time_on_track?: number | null
          timestamp?: string
          train_id?: string | null
          water_level?: number | null
        }
        Update: {
          avg_speed?: number | null
          coach_id?: string | null
          distance_delta?: number | null
          fuel_status?: string | null
          id?: string
          speed?: number | null
          time_on_track?: number | null
          timestamp?: string
          train_id?: string | null
          water_level?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "telemetry_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "coaches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "telemetry_train_id_fkey"
            columns: ["train_id"]
            isOneToOne: false
            referencedRelation: "trains"
            referencedColumns: ["id"]
          },
        ]
      }
      trains: {
        Row: {
          arrival_time: string | null
          capacity: number | null
          created_at: string
          created_by: string | null
          current_station: string | null
          delay: number | null
          departure_time: string | null
          id: string
          loco_pilot_id: string | null
          next_station: string | null
          status: string | null
          train_name: string
          train_number: string
          train_type: string | null
        }
        Insert: {
          arrival_time?: string | null
          capacity?: number | null
          created_at?: string
          created_by?: string | null
          current_station?: string | null
          delay?: number | null
          departure_time?: string | null
          id?: string
          loco_pilot_id?: string | null
          next_station?: string | null
          status?: string | null
          train_name: string
          train_number: string
          train_type?: string | null
        }
        Update: {
          arrival_time?: string | null
          capacity?: number | null
          created_at?: string
          created_by?: string | null
          current_station?: string | null
          delay?: number | null
          departure_time?: string | null
          id?: string
          loco_pilot_id?: string | null
          next_station?: string | null
          status?: string | null
          train_name?: string
          train_number?: string
          train_type?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_settings: {
        Row: {
          coach_mute_by_default: boolean | null
          email_alerts: boolean | null
          id: string
          in_app_alerts: boolean | null
          sms_alerts: boolean | null
          theme: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          coach_mute_by_default?: boolean | null
          email_alerts?: boolean | null
          id?: string
          in_app_alerts?: boolean | null
          sms_alerts?: boolean | null
          theme?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          coach_mute_by_default?: boolean | null
          email_alerts?: boolean | null
          id?: string
          in_app_alerts?: boolean | null
          sms_alerts?: boolean | null
          theme?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "station_master" | "loco_pilot"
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
      app_role: ["admin", "station_master", "loco_pilot"],
    },
  },
} as const
