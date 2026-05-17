// Auto-generated-style database types for Supabase
// Run `supabase gen types typescript` to regenerate from your project

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      products: {
        Row: {
          id: string;
          slug: string;
          name: string;
          description: string | null;
          price: number;
          stock: number;
          sizes: string[];
          category: string;
          images: string[];
          status: "active" | "out_of_stock" | "archived";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          description?: string | null;
          price: number;
          stock?: number;
          sizes?: string[];
          category: string;
          images?: string[];
          status?: "active" | "out_of_stock" | "archived";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          name?: string;
          description?: string | null;
          price?: number;
          stock?: number;
          sizes?: string[];
          category?: string;
          images?: string[];
          status?: "active" | "out_of_stock" | "archived";
          updated_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      product_status: "active" | "out_of_stock" | "archived";
    };
  };
}
