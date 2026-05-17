"use client";

import { useRouter, usePathname } from "next/navigation";
import { useCallback, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { Category } from "@/lib/types";

interface CatalogFiltersProps {
  categories: Category[];
  activeCategory?: string;
  currentSearch?: string;
  total: number;
}

export function CatalogFilters({
  categories,
  activeCategory = "all",
  currentSearch,
  total,
}: CatalogFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [search, setSearch] = useState(currentSearch ?? "");
  const [showFilters, setShowFilters] = useState(false);

  const navigate = useCallback(
    (params: Record<string, string | undefined>) => {
      const sp = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v && v !== "all") sp.set(k, v);
      });
      const query = sp.toString();
      router.push(query ? `${pathname}?${query}` : pathname);
    },
    [router, pathname]
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ search: search || undefined, category: activeCategory });
  };

  const handleCategory = (cat: string) => {
    navigate({ category: cat, search: currentSearch });
  };

  const clearSearch = () => {
    setSearch("");
    navigate({ category: activeCategory });
  };

  return (
    <div className="mb-8 space-y-4">
      {/* Top bar: search + filter toggle */}
      <div className="flex items-center gap-4">
        {/* Search */}
        <form onSubmit={handleSearch} className="flex-1 max-w-sm">
          <div className="relative">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-9 pr-8 py-2 text-sm bg-transparent border border-[hsl(var(--border))] outline-none focus:border-[hsl(var(--foreground))] transition-colors placeholder:text-[hsl(var(--muted-foreground))]"
            />
            {search && (
              <button
                type="button"
                onClick={clearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
              >
                <X size={12} />
              </button>
            )}
          </div>
        </form>

        <p className="text-xs text-[hsl(var(--muted-foreground))] ml-auto">
          {total} {total === 1 ? "piece" : "pieces"}
        </p>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className="md:hidden flex items-center gap-1.5 text-xs tracking-[0.1em] uppercase border border-[hsl(var(--border))] px-3 py-2 hover:bg-[hsl(var(--secondary))] transition-colors"
        >
          <SlidersHorizontal size={12} />
          Filter
        </button>
      </div>

      {/* Category pills */}
      <div className={`flex flex-wrap gap-2 ${showFilters ? "block" : "hidden md:flex"}`}>
        <button
          onClick={() => handleCategory("all")}
          className={`px-4 py-1.5 text-xs tracking-[0.1em] uppercase border transition-colors ${
            activeCategory === "all" || !activeCategory
              ? "bg-[hsl(var(--foreground))] text-[hsl(var(--background))] border-[hsl(var(--foreground))]"
              : "border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:border-[hsl(var(--foreground))] hover:text-[hsl(var(--foreground))]"
          }`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.slug}
            onClick={() => handleCategory(cat.name)}
            className={`px-4 py-1.5 text-xs tracking-[0.1em] uppercase border transition-colors ${
              activeCategory?.toLowerCase() === cat.name.toLowerCase()
                ? "bg-[hsl(var(--foreground))] text-[hsl(var(--background))] border-[hsl(var(--foreground))]"
                : "border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:border-[hsl(var(--foreground))] hover:text-[hsl(var(--foreground))]"
            }`}
          >
            {cat.name}
            <span className="ml-1.5 opacity-50">({cat.count})</span>
          </button>
        ))}
      </div>

      {/* Active search indicator */}
      {currentSearch && (
        <div className="flex items-center gap-2 text-sm">
          <span className="text-[hsl(var(--muted-foreground))]">Results for:</span>
          <span className="font-medium">&ldquo;{currentSearch}&rdquo;</span>
          <button
            onClick={clearSearch}
            className="text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
