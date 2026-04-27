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
      prayer_entries: {
        Row: {
          id: string;
          user_id: string;
          gregorian_date: string;
          fajr_status: Database["public"]["Enums"]["prayer_status"] | null;
          dhuhr_status: Database["public"]["Enums"]["prayer_status"] | null;
          asr_status: Database["public"]["Enums"]["prayer_status"] | null;
          maghrib_status: Database["public"]["Enums"]["prayer_status"] | null;
          isha_status: Database["public"]["Enums"]["prayer_status"] | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          gregorian_date: string;
          fajr_status?: Database["public"]["Enums"]["prayer_status"] | null;
          dhuhr_status?: Database["public"]["Enums"]["prayer_status"] | null;
          asr_status?: Database["public"]["Enums"]["prayer_status"] | null;
          maghrib_status?: Database["public"]["Enums"]["prayer_status"] | null;
          isha_status?: Database["public"]["Enums"]["prayer_status"] | null;
          notes?: string | null;
        };
        Update: Partial<
          Omit<
            Database["public"]["Tables"]["prayer_entries"]["Row"],
            "id" | "user_id" | "created_at"
          >
        >;
      };
      quran_entries: {
        Row: {
          id: string;
          user_id: string;
          gregorian_date: string;
          pages_read: number;
          verses_read: number;
          surah_start: number | null;
          ayah_start: number | null;
          surah_end: number | null;
          ayah_end: number | null;
          type: Database["public"]["Enums"]["quran_entry_type"];
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          gregorian_date: string;
          pages_read?: number;
          verses_read?: number;
          surah_start?: number | null;
          ayah_start?: number | null;
          surah_end?: number | null;
          ayah_end?: number | null;
          type?: Database["public"]["Enums"]["quran_entry_type"];
          notes?: string | null;
        };
        Update: Partial<
          Omit<
            Database["public"]["Tables"]["quran_entries"]["Row"],
            "id" | "user_id" | "created_at"
          >
        >;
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
      prayer_status: "on_time" | "late" | "mosque" | "missed" | "excused";
      quran_entry_type: "reading" | "memorization" | "review";
    };
  };
};
