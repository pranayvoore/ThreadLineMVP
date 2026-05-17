import { type NextRequest, NextResponse } from "next/server";
import { getProducts } from "@/lib/services/products";
import type { ProductFilters } from "@/lib/types";

// GET /api/products?category=...&search=...&page=...&pageSize=...
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;

    const filters: ProductFilters = {
      category: searchParams.get("category") ?? undefined,
      search: searchParams.get("search") ?? undefined,
      inStock: searchParams.get("inStock") === "true",
      page: parseInt(searchParams.get("page") ?? "1", 10),
      pageSize: Math.min(parseInt(searchParams.get("pageSize") ?? "24", 10), 48),
    };

    const result = await getProducts(filters);

    return NextResponse.json(result, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch (error) {
    console.error("[API /products] Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}
