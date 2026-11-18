/*
 * Nixbird - A modern, full-stack e-commerce platform
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

// @/types/database.types.ts

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      addresses: {
        Row: {
          address_line: string;
          created_at: string | null;
          district: string;
          division: string;
          full_name: string;
          id: string;
          is_default: boolean | null;
          label: string | null;
          phone: string;
          union_name: string;
          upazila: string;
          updated_at: string | null;
          user_id: string;
        };
        Insert: {
          address_line: string;
          created_at?: string | null;
          district: string;
          division?: string;
          full_name: string;
          id?: string;
          is_default?: boolean | null;
          label?: string | null;
          phone: string;
          union_name?: string;
          upazila?: string;
          updated_at?: string | null;
          user_id: string;
        };
        Update: {
          address_line?: string;
          created_at?: string | null;
          district?: string;
          division?: string;
          full_name?: string;
          id?: string;
          is_default?: boolean | null;
          label?: string | null;
          phone?: string;
          union_name?: string;
          upazila?: string;
          updated_at?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "addresses_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      capi_events: {
        Row: {
          created_at: string;
          error: string | null;
          event_id: string;
          event_name: string;
          event_source_url: string | null;
          id: string;
          raw_payload: Json | null;
          success: boolean;
          user_ip: string | null;
        };
        Insert: {
          created_at?: string;
          error?: string | null;
          event_id: string;
          event_name: string;
          event_source_url?: string | null;
          id?: string;
          raw_payload?: Json | null;
          success?: boolean;
          user_ip?: string | null;
        };
        Update: {
          created_at?: string;
          error?: string | null;
          event_id?: string;
          event_name?: string;
          event_source_url?: string | null;
          id?: string;
          raw_payload?: Json | null;
          success?: boolean;
          user_ip?: string | null;
        };
        Relationships: [];
      };
      categories: {
        Row: {
          created_at: string | null;
          department_id: string | null;
          gender: string | null;
          id: string;
          is_active: boolean | null;
          name: string;
          slug: string;
          sort_order: number | null;
        };
        Insert: {
          created_at?: string | null;
          department_id?: string | null;
          gender?: string | null;
          id?: string;
          is_active?: boolean | null;
          name: string;
          slug: string;
          sort_order?: number | null;
        };
        Update: {
          created_at?: string | null;
          department_id?: string | null;
          gender?: string | null;
          id?: string;
          is_active?: boolean | null;
          name?: string;
          slug?: string;
          sort_order?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "categories_department_id_fkey";
            columns: ["department_id"];
            isOneToOne: false;
            referencedRelation: "departments";
            referencedColumns: ["id"];
          },
        ];
      };
      coupon_usages: {
        Row: {
          coupon_id: string;
          discount_applied: number;
          id: string;
          order_id: string | null;
          used_at: string | null;
          user_id: string;
        };
        Insert: {
          coupon_id: string;
          discount_applied: number;
          id?: string;
          order_id?: string | null;
          used_at?: string | null;
          user_id: string;
        };
        Update: {
          coupon_id?: string;
          discount_applied?: number;
          id?: string;
          order_id?: string | null;
          used_at?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "coupon_usages_coupon_id_fkey";
            columns: ["coupon_id"];
            isOneToOne: false;
            referencedRelation: "coupons";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "coupon_usages_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "coupon_usages_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      coupons: {
        Row: {
          code: string;
          coupon_type: string;
          created_at: string | null;
          created_by: string | null;
          description: string | null;
          discount_type: string;
          discount_value: number;
          id: string;
          is_active: boolean;
          max_discount_amount: number | null;
          max_uses_per_user: number;
          max_uses_total: number | null;
          min_order_amount: number;
          updated_at: string | null;
          valid_from: string;
          valid_until: string | null;
        };
        Insert: {
          code: string;
          coupon_type?: string;
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          discount_type: string;
          discount_value: number;
          id?: string;
          is_active?: boolean;
          max_discount_amount?: number | null;
          max_uses_per_user?: number;
          max_uses_total?: number | null;
          min_order_amount?: number;
          updated_at?: string | null;
          valid_from?: string;
          valid_until?: string | null;
        };
        Update: {
          code?: string;
          coupon_type?: string;
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          discount_type?: string;
          discount_value?: number;
          id?: string;
          is_active?: boolean;
          max_discount_amount?: number | null;
          max_uses_per_user?: number;
          max_uses_total?: number | null;
          min_order_amount?: number;
          updated_at?: string | null;
          valid_from?: string;
          valid_until?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "coupons_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      departments: {
        Row: {
          created_at: string | null;
          id: string;
          is_active: boolean | null;
          name: string;
          slug: string;
          sort_order: number | null;
        };
        Insert: {
          created_at?: string | null;
          id?: string;
          is_active?: boolean | null;
          name: string;
          slug: string;
          sort_order?: number | null;
        };
        Update: {
          created_at?: string | null;
          id?: string;
          is_active?: boolean | null;
          name?: string;
          slug?: string;
          sort_order?: number | null;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          color: string;
          created_at: string | null;
          id: string;
          order_id: string;
          price: number;
          product_id: string | null;
          product_image: string | null;
          product_name: string;
          quantity: number;
          size: string;
          variant_id: string | null;
        };
        Insert: {
          color?: string;
          created_at?: string | null;
          id?: string;
          order_id: string;
          price: number;
          product_id?: string | null;
          product_image?: string | null;
          product_name: string;
          quantity: number;
          size: string;
          variant_id?: string | null;
        };
        Update: {
          color?: string;
          created_at?: string | null;
          id?: string;
          order_id?: string;
          price?: number;
          product_id?: string | null;
          product_image?: string | null;
          product_name?: string;
          quantity?: number;
          size?: string;
          variant_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_variant_id_fkey";
            columns: ["variant_id"];
            isOneToOne: false;
            referencedRelation: "product_variants";
            referencedColumns: ["id"];
          },
        ];
      };
      order_tracking_events: {
        Row: {
          created_at: string | null;
          id: string;
          note: string | null;
          order_id: string;
          status: string;
        };
        Insert: {
          created_at?: string | null;
          id?: string;
          note?: string | null;
          order_id: string;
          status: string;
        };
        Update: {
          created_at?: string | null;
          id?: string;
          note?: string | null;
          order_id?: string;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "order_tracking_events_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
        ];
      };
      orders: {
        Row: {
          address_id: string | null;
          bkash_trx_id: string | null;
          coupon_id: string | null;
          created_at: string | null;
          delivery_status: string | null;
          discount_amount: number | null;
          id: string;
          notes: string | null;
          payment_method: string;
          status: string | null;
          steadfast_consignment_id: number | null;
          steadfast_tracking_code: string | null;
          total_price: number;
          updated_at: string | null;
          user_id: string | null;
        };
        Insert: {
          address_id?: string | null;
          bkash_trx_id?: string | null;
          coupon_id?: string | null;
          created_at?: string | null;
          delivery_status?: string | null;
          discount_amount?: number | null;
          id?: string;
          notes?: string | null;
          payment_method?: string;
          status?: string | null;
          steadfast_consignment_id?: number | null;
          steadfast_tracking_code?: string | null;
          total_price: number;
          updated_at?: string | null;
          user_id?: string | null;
        };
        Update: {
          address_id?: string | null;
          bkash_trx_id?: string | null;
          coupon_id?: string | null;
          created_at?: string | null;
          delivery_status?: string | null;
          discount_amount?: number | null;
          id?: string;
          notes?: string | null;
          payment_method?: string;
          status?: string | null;
          steadfast_consignment_id?: number | null;
          steadfast_tracking_code?: string | null;
          total_price?: number;
          updated_at?: string | null;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "orders_address_id_fkey";
            columns: ["address_id"];
            isOneToOne: false;
            referencedRelation: "addresses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "orders_coupon_id_fkey";
            columns: ["coupon_id"];
            isOneToOne: false;
            referencedRelation: "coupons";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "orders_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      product_variants: {
        Row: {
          color: string;
          color_hex: string | null;
          created_at: string | null;
          id: string;
          image_url: string | null;
          product_id: string;
          size: string;
          stock: number;
        };
        Insert: {
          color: string;
          color_hex?: string | null;
          created_at?: string | null;
          id?: string;
          image_url?: string | null;
          product_id: string;
          size: string;
          stock?: number;
        };
        Update: {
          color?: string;
          color_hex?: string | null;
          created_at?: string | null;
          id?: string;
          image_url?: string | null;
          product_id?: string;
          size?: string;
          stock?: number;
        };
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      products: {
        Row: {
          category_id: string | null;
          created_at: string | null;
          description: string | null;
          discount_price: number | null;
          id: string;
          images: string[] | null;
          is_active: boolean | null;
          is_featured: boolean | null;
          name: string;
          price: number;
          search_vector: unknown;
          slug: string;
          updated_at: string | null;
        };
        Insert: {
          category_id?: string | null;
          created_at?: string | null;
          description?: string | null;
          discount_price?: number | null;
          id?: string;
          images?: string[] | null;
          is_active?: boolean | null;
          is_featured?: boolean | null;
          name: string;
          price: number;
          search_vector?: unknown;
          slug: string;
          updated_at?: string | null;
        };
        Update: {
          category_id?: string | null;
          created_at?: string | null;
          description?: string | null;
          discount_price?: number | null;
          id?: string;
          images?: string[] | null;
          is_active?: boolean | null;
          is_featured?: boolean | null;
          name?: string;
          price?: number;
          search_vector?: unknown;
          slug?: string;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          created_at: string | null;
          first_login_coupon_claimed: boolean | null;
          first_login_coupon_id: string | null;
          full_name: string | null;
          id: string;
          phone: string | null;
          role: number | null;
          tier: string | null;
          updated_at: string | null;
        };
        Insert: {
          avatar_url?: string | null;
          created_at?: string | null;
          first_login_coupon_claimed?: boolean | null;
          first_login_coupon_id?: string | null;
          full_name?: string | null;
          id: string;
          phone?: string | null;
          role?: number | null;
          tier?: string | null;
          updated_at?: string | null;
        };
        Update: {
          avatar_url?: string | null;
          created_at?: string | null;
          first_login_coupon_claimed?: boolean | null;
          first_login_coupon_id?: string | null;
          full_name?: string | null;
          id?: string;
          phone?: string | null;
          role?: number | null;
          tier?: string | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_first_login_coupon_id_fkey";
            columns: ["first_login_coupon_id"];
            isOneToOne: false;
            referencedRelation: "coupons";
            referencedColumns: ["id"];
          },
        ];
      };
      reviews: {
        Row: {
          comment: string | null;
          created_at: string | null;
          guest_name: string | null;
          id: string;
          is_verified_purchase: boolean | null;
          product_id: string;
          rating: number;
          user_id: string | null;
        };
        Insert: {
          comment?: string | null;
          created_at?: string | null;
          guest_name?: string | null;
          id?: string;
          is_verified_purchase?: boolean | null;
          product_id: string;
          rating: number;
          user_id?: string | null;
        };
        Update: {
          comment?: string | null;
          created_at?: string | null;
          guest_name?: string | null;
          id?: string;
          is_verified_purchase?: boolean | null;
          product_id?: string;
          rating?: number;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "reviews_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reviews_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      claim_first_login_coupon: { Args: never; Returns: Json };
      create_order_atomic: {
        Args: {
          p_address_id: string;
          p_bkash_trx_id: string;
          p_items: Json;
          p_notes: string;
          p_payment_method: string;
          p_total_price: number;
          p_user_id: string;
        };
        Returns: string;
      };
      deduct_stock: {
        Args: { p_quantity: number; p_variant_id: string };
        Returns: undefined;
      };
      search_products_smart: {
        Args: { result_limit?: number; search_query: string };
        Returns: {
          categories: Json;
          created_at: string;
          discount_price: number;
          id: string;
          images: string[];
          name: string;
          price: number;
          product_variants: Json;
          slug: string;
        }[];
      };
      show_limit: { Args: never; Returns: number };
      show_trgm: { Args: { "": string }; Returns: string[] };
      validate_coupon: {
        Args: {
          p_coupon_code: string;
          p_order_total: number;
          p_user_id: string;
        };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
