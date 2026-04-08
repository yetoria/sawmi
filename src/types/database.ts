export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string;
          avatar_url: string | null;
          mosque_url: string | null;
          suhoor_margin: number;
          latitude: number | null;
          longitude: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name: string;
          avatar_url?: string | null;
          mosque_url?: string | null;
          suhoor_margin?: number;
          latitude?: number | null;
          longitude?: number | null;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
      };
      fasting_entries: {
        Row: {
          id: string;
          user_id: string;
          gregorian_date: string;
          hijri_day: number;
          hijri_month: number;
          hijri_year: number;
          type: Database["public"]["Enums"]["fasting_type"];
          status: Database["public"]["Enums"]["fasting_status"];
          missed_reason: Database["public"]["Enums"]["missed_reason"] | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          user_id: string;
          gregorian_date: string;
          hijri_day: number;
          hijri_month: number;
          hijri_year: number;
          type: Database["public"]["Enums"]["fasting_type"];
          status: Database["public"]["Enums"]["fasting_status"];
          missed_reason?: Database["public"]["Enums"]["missed_reason"] | null;
          notes?: string | null;
        };
        Update: Partial<
          Omit<
            Database["public"]["Tables"]["fasting_entries"]["Row"],
            "id" | "user_id" | "created_at"
          >
        >;
      };
      qadaa_debts: {
        Row: {
          id: string;
          user_id: string;
          initial_debt: number;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
      };
      reminder_settings: {
        Row: {
          id: string;
          user_id: string;
          enabled: boolean;
          evening_time: string;
          remind_monday: boolean;
          remind_thursday: boolean;
          remind_ramadan: boolean;
          remind_occasions: boolean;
          push_subscription: Json | null;
          created_at: string;
          updated_at: string;
        };
      };
      islamic_occasions: {
        Row: {
          id: string;
          hijri_month: number;
          hijri_day: number;
          name_fr: string;
          name_ar: string;
          type: string;
          fasting_recommended: boolean;
        };
      };
    };
    Enums: {
      fasting_type:
        | "ramadan"
        | "shawwal"
        | "monday_thursday"
        | "qadaa"
        | "nafil";
      fasting_status: "completed" | "broken" | "missed" | "qadaa_done";
      missed_reason:
        | "illness"
        | "travel"
        | "intentional"
        | "menstruation"
        | "other";
    };
  };
};
