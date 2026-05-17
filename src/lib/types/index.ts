// ─────────────────────────────────────────────────────────────
// Core Domain Types
// ─────────────────────────────────────────────────────────────

export type ProductStatus = "active" | "out_of_stock" | "archived";

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  sizes: string[];
  category: string;
  images: string[]; // Cloudinary URLs
  status: ProductStatus;
  created_at: string;
  updated_at: string;
}

export interface ProductCard {
  id: string;
  slug: string;
  name: string;
  price: number;
  stock: number;
  sizes: string[];
  category: string;
  images: string[];
  status: ProductStatus;
}

export interface Category {
  name: string;
  count: number;
  slug: string;
}

// ─────────────────────────────────────────────────────────────
// WhatsApp / Webhook Types
// ─────────────────────────────────────────────────────────────

export interface TwilioWebhookPayload {
  MessageSid: string;
  AccountSid: string;
  From: string; // e.g. "whatsapp:+919876543210"
  To: string;
  Body: string;
  NumMedia: string;
  MediaUrl0?: string;
  MediaContentType0?: string;
  MediaUrl1?: string;
  MediaContentType1?: string;
  // up to 10 media items
  [key: `MediaUrl${number}`]: string | undefined;
  [key: `MediaContentType${number}`]: string | undefined;
}

export interface ParsedProductCommand {
  action: "new" | "update" | "delete";
  name: string;
  description?: string;
  price?: number;
  stock?: number;
  sizes?: string[];
  category?: string;
  mediaUrls?: string[];
}

export type CommandParseResult =
  | { success: true; command: ParsedProductCommand }
  | { success: false; error: string };

// ─────────────────────────────────────────────────────────────
// API Response Types
// ─────────────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface ProductsApiResponse {
  products: ProductCard[];
  total: number;
  page: number;
  pageSize: number;
  categories: Category[];
}

// ─────────────────────────────────────────────────────────────
// Search / Filter Types
// ─────────────────────────────────────────────────────────────

export interface ProductFilters {
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  page?: number;
  pageSize?: number;
}
