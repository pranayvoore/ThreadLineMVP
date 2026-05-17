import Link from "next/link";
import Image from "next/image";
import { formatPrice } from "@/lib/utils";
import type { ProductCard } from "@/lib/types";

interface ProductCardProps {
  product: ProductCard;
  priority?: boolean;
}

export function ProductCardComponent({ product, priority = false }: ProductCardProps) {
  const inStock = product.stock > 0;
  const isLowStock = product.stock > 0 && product.stock < 5;
  const hasImage = product.images.length > 0;

  return (
    <Link
      href={`/product/${product.slug}`}
      className="group block"
      aria-label={`${product.name} — ${formatPrice(product.price)}`}
    >
      {/* Image */}
      <div className="relative aspect-product overflow-hidden bg-[hsl(var(--secondary))] mb-3">
        {hasImage ? (
          <>
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
              priority={priority}
            />
            {/* Second image on hover */}
            {product.images[1] && (
              <Image
                src={product.images[1]}
                alt={`${product.name} — alternate view`}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="object-cover object-center opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              />
            )}
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[hsl(var(--muted-foreground))]">
            <span className="font-display text-4xl opacity-20">T</span>
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {!inStock && (
            <span className="bg-white/90 text-xs px-2 py-0.5 text-red-600 font-medium">
              Sold Out
            </span>
          )}
          {isLowStock && (
            <span className="bg-amber-50/90 text-xs px-2 py-0.5 text-amber-700 font-medium">
              Only {product.stock} left
            </span>
          )}
        </div>

        {/* Quick sizes on hover */}
        {product.sizes.length > 0 && inStock && (
          <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="flex flex-wrap gap-1">
              {product.sizes.map((size) => (
                <span
                  key={size}
                  className="bg-white/90 backdrop-blur-sm text-xs px-2 py-0.5 text-[hsl(var(--foreground))]"
                >
                  {size}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="space-y-0.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-medium leading-snug group-hover:underline underline-offset-2 line-clamp-1">
            {product.name}
          </h3>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-xs text-[hsl(var(--muted-foreground))]">
            {product.category}
          </p>
          <p className={`text-sm font-medium ${!inStock ? "text-[hsl(var(--muted-foreground))]" : ""}`}>
            {formatPrice(product.price)}
          </p>
        </div>
      </div>
    </Link>
  );
}
