import { ProductCardComponent } from "./ProductCard";
import type { ProductCard } from "@/lib/types";

interface ProductGridProps {
  products: ProductCard[];
}

export function ProductGrid({ products }: ProductGridProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10">
      {products.map((product, index) => (
        <ProductCardComponent
          key={product.id}
          product={product}
          priority={index < 4} // Prioritize first 4 images for LCP
        />
      ))}
    </div>
  );
}
