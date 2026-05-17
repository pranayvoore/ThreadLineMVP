import { createServerClient } from "@/lib/supabase/client";
import { slugify } from "@/lib/utils";
import type {
  Product,
  ProductCard,
  ProductFilters,
  Category,
} from "@/lib/types";

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

type CategoryRow = {
  category: string | null;
};

// ─────────────────────────────────────────────────────────────
// Product Repository
// ─────────────────────────────────────────────────────────────

export async function getProducts(
  filters: ProductFilters = {}
): Promise<{
  products: ProductCard[];
  total: number;
  categories: Category[];
}> {
  const supabase = createServerClient();

  const {
    category,
    search,
    inStock,
    page = 1,
    pageSize = 24,
  } = filters;

  const offset = (page - 1) * pageSize;

  let query = supabase
    .from("products")
    .select(
      "id, slug, name, price, stock, sizes, category, images, status",
      { count: "exact" }
    )
    .neq("status", "archived")
    .order("created_at", { ascending: false });

  // Category filter
  if (category && category !== "all") {
    query = query.ilike("category", category);
  }

  // Search filter
  if (search) {
    query = query.or(
      `name.ilike.%${search}%,description.ilike.%${search}%,category.ilike.%${search}%`
    );
  }

  // Stock filter
  if (inStock) {
    query = query.gt("stock", 0);
  }

  const {
    data,
    error,
    count,
  } = await query.range(offset, offset + pageSize - 1);

  if (error) {
    console.error("[getProducts] Supabase error:", error);
    throw new Error(error.message);
  }

  // ─────────────────────────────────────────────────────────────
  // Fetch categories separately
  // ─────────────────────────────────────────────────────────────

  const { data: catData, error: catError } = await supabase
    .from("products")
    .select("category")
    .neq("status", "archived");

  if (catError) {
    console.error("[getProducts] Category fetch error:", catError);
    throw new Error(catError.message);
  }

  const categoryRows: CategoryRow[] =
    (catData as CategoryRow[] | null) ?? [];

  const categoryCounts: Record<string, number> = {};

  for (const row of categoryRows) {
    if (!row.category) continue;

    categoryCounts[row.category] =
      (categoryCounts[row.category] ?? 0) + 1;
  }

  const categories: Category[] = Object.entries(categoryCounts).map(
    ([name, count]) => ({
      name,
      count,
      slug: slugify(name),
    })
  );

  return {
    products: ((data as ProductCard[] | null) ?? []) as ProductCard[],
    total: count ?? 0,
    categories,
  };
}

// ─────────────────────────────────────────────────────────────
// Get Product By Slug
// ─────────────────────────────────────────────────────────────

export async function getProductBySlug(
  slug: string
): Promise<Product | null> {
  const supabase = createServerClient();

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .neq("status", "archived")
    .single();

  if (error) {
    // Not found
    if (error.code === "PGRST116") {
      return null;
    }

    throw new Error(error.message);
  }

  return data as Product;
}

// ─────────────────────────────────────────────────────────────
// Get Product By Name
// ─────────────────────────────────────────────────────────────

export async function getProductByName(
  name: string
): Promise<Product | null> {
  const supabase = createServerClient();

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .ilike("name", name)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data as Product | null;
}

// ─────────────────────────────────────────────────────────────
// Create Product
// ─────────────────────────────────────────────────────────────

export async function createProduct(input: {
  name: string;
  description?: string;
  price: number;
  stock: number;
  sizes: string[];
  category: string;
  images: string[];
}): Promise<Product> {
  const supabase = createServerClient();

  // Generate unique slug
  const baseSlug = slugify(input.name);
  const slug = `${baseSlug}-${Date.now().toString(36)}`;

  const { data, error } = await supabase
    .from("products")
    .insert({
      slug,
      name: input.name,
      description: input.description ?? null,
      price: input.price,
      stock: input.stock,
      sizes: input.sizes,
      category: input.category,
      images: input.images,
      status: input.stock > 0 ? "active" : "out_of_stock",
    } as any)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Product;
}

// ─────────────────────────────────────────────────────────────
// Update Product
// ─────────────────────────────────────────────────────────────

export async function updateProduct(
  id: string,
  updates: {
    description?: string;
    price?: number;
    stock?: number;
    sizes?: string[];
    category?: string;
    images?: string[];
  }
): Promise<Product> {
  const supabase = createServerClient();

  const statusUpdate: Partial<{
    status: "active" | "out_of_stock";
  }> = {};

  // Auto-update status based on stock
  if (typeof updates.stock === "number") {
    statusUpdate.status =
      updates.stock > 0 ? "active" : "out_of_stock";
  }

  const { data, error } = await (supabase
    .from("products") as any)
    .update({
      ...updates,
      ...statusUpdate,
      updated_at: new Date().toISOString(),
    } as any) 
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Product;
}

// ─────────────────────────────────────────────────────────────
// Archive Product
// ─────────────────────────────────────────────────────────────

export async function archiveProduct(
  id: string
): Promise<void> {
  const supabase = createServerClient();

  const { error } = await (supabase
    .from("products")as any)
    .update({
      status: "archived",
      updated_at: new Date().toISOString(),
    } as any)
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }
}

// ─────────────────────────────────────────────────────────────
// Featured Products
// ─────────────────────────────────────────────────────────────

export async function getFeaturedProducts(
  limit = 8
): Promise<ProductCard[]> {
  const supabase = createServerClient();

  const { data, error } = await supabase
    .from("products")
    .select(
      "id, slug, name, price, stock, sizes, category, images, status"
    )
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(error.message);
  }

  return ((data as ProductCard[] | null) ?? []) as ProductCard[];
}