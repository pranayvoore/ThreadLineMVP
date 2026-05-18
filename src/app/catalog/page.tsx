import type { Metadata } from "next";
import { Suspense } from "react";
import { getProducts } from "@/lib/services/products";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import { CatalogFilters } from "@/components/catalog/CatalogFilters";
import { ProductGridSkeleton } from "@/components/catalog/ProductGridSkeleton";

export const metadata: Metadata = {
  title: "Shop Our Collection",
  description: "Browse our collection of authentic chudidhar dresses, sarees, and Indo-western wear. Find your perfect piece with easy filtering and search.",
};

export const revalidate = 300;

interface CatalogPageProps {
  searchParams: Promise<{
    category?: string;
    search?: string;
    page?: string;
  }>;
}

async function CatalogResults({
  category,
  search,
  page,
}: {
  category?: string;
  search?: string;
  page?: string;
}) {
  const currentPage = parseInt(page ?? "1", 10);

  const { products, total, categories } = await getProducts({
    category: category !== "all" ? category : undefined,
    search,
    page: currentPage,
    pageSize: 24,
  });

  const totalPages = Math.ceil(total / 24);

  return (
    <>
      <CatalogFilters
        categories={categories}
        activeCategory={category ?? "all"}
        currentSearch={search}
        total={total}
      />

      {products.length > 0 ? (
        <>
          <ProductGrid products={products} />

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-16 flex justify-center gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
                const params = new URLSearchParams();
                if (category) params.set("category", category);
                if (search) params.set("search", search);
                params.set("page", String(p));

                return (
                  <a
                    key={p}
                    href={`/catalog?${params.toString()}`}
                    className={`w-10 h-10 flex items-center justify-center text-sm border transition-colors ${
                      p === currentPage
                        ? "bg-[hsl(var(--foreground))] text-[hsl(var(--background))] border-[hsl(var(--foreground))]"
                        : "border-[hsl(var(--border))] hover:border-[hsl(var(--foreground))]"
                    }`}
                  >
                    {p}
                  </a>
                );
              })}
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-32">
          <p className="font-display text-5xl mb-4">Nothing found</p>
          <p className="text-[hsl(var(--muted-foreground))] mb-8">
            {search
              ? `No products match "${search}"`
              : "No products in this category yet"}
          </p>
          <a
            href="/catalog"
            className="inline-flex items-center gap-2 border border-[hsl(var(--border))] px-8 py-3 text-sm hover:bg-[hsl(var(--secondary))] transition-colors"
          >
            Clear filters
          </a>
        </div>
      )}
    </>
  );
}

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const params = await searchParams;
  const { category, search, page } = params;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-24">
      {/* Page header */}
      <div className="mb-10">
        <p className="text-xs tracking-[0.3em] uppercase text-[hsl(var(--muted-foreground))] mb-2">
          Collection
        </p>
        <h1 className="font-display text-5xl md:text-6xl">
          {search ? `"${search}"` : category && category !== "all" ? category : "All Pieces"}
        </h1>
      </div>

      <Suspense fallback={<ProductGridSkeleton />}>
        <CatalogResults category={category} search={search} page={page} />
      </Suspense>
    </div>
  );
}
