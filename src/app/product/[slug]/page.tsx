import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { getProductBySlug, getProducts } from "@/lib/services/products";
import { WhatsAppButton } from "@/components/catalog/WhatsAppButton";
import { SizeSelector } from "@/components/catalog/SizeSelector";
import { ProductImageGallery } from "@/components/catalog/ProductImageGallery";
import { formatPrice } from "@/lib/utils";
import { ArrowLeft, Package, Tag } from "lucide-react";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return { title: "Product Not Found" };
  }

  return {
    title: product.name,
    description: product.description ?? `Shop ${product.name} — ${product.category}`,
    openGraph: {
      title: product.name,
      description: product.description ?? `Shop ${product.name}`,
      images: product.images[0] ? [{ url: product.images[0] }] : [],
    },
  };
}

export async function generateStaticParams() {
  const { products } = await getProducts({ pageSize: 100 });
  return products.map((p) => ({ slug: p.slug }));
}

export const revalidate = 300;

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) notFound();

  const inStock = product.stock > 0;

  // Structured data
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images,
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: "INR",
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-[hsl(var(--muted-foreground))] mb-8">
          <Link href="/" className="hover:text-[hsl(var(--foreground))] transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link href="/catalog" className="hover:text-[hsl(var(--foreground))] transition-colors">
            Catalog
          </Link>
          <span>/</span>
          <Link
            href={`/catalog?category=${product.category}`}
            className="hover:text-[hsl(var(--foreground))] transition-colors"
          >
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-[hsl(var(--foreground))] truncate max-w-[200px]">
            {product.name}
          </span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
          {/* ── Image Gallery ────────────────────────────────── */}
          <ProductImageGallery images={product.images} name={product.name} />

          {/* ── Product Info ─────────────────────────────────── */}
          <div className="flex flex-col">
            {/* Category tag */}
            <div className="flex items-center gap-2 mb-4">
              <span className="inline-flex items-center gap-1.5 text-xs tracking-[0.2em] uppercase text-[hsl(var(--muted-foreground))]">
                <Tag size={11} />
                {product.category}
              </span>
              {!inStock && (
                <span className="text-xs bg-red-50 text-red-600 px-2 py-0.5 rounded-sm">
                  Sold Out
                </span>
              )}
            </div>

            <h1 className="font-display text-4xl md:text-5xl mb-4 text-balance">
              {product.name}
            </h1>

            <p className="text-3xl font-display font-light mb-6">
              {formatPrice(product.price)}
            </p>

            {product.description && (
              <p className="text-[hsl(var(--muted-foreground))] leading-relaxed mb-8 border-t border-[hsl(var(--border))] pt-6">
                {product.description}
              </p>
            )}

            {/* Sizes */}
            {product.sizes.length > 0 && (
              <div className="mb-8">
                <p className="text-xs tracking-[0.2em] uppercase mb-3 text-[hsl(var(--muted-foreground))]">
                  Available Sizes
                </p>
                <SizeSelector sizes={product.sizes} />
              </div>
            )}

            {/* Stock */}
            <div className="flex items-center gap-2 text-sm text-[hsl(var(--muted-foreground))] mb-8">
              <Package size={14} />
              {inStock ? (
                <span>
                  {product.stock < 5 ? (
                    <span className="text-amber-600">
                      Only {product.stock} left in stock
                    </span>
                  ) : (
                    `${product.stock} in stock`
                  )}
                </span>
              ) : (
                <span className="text-red-500">Out of stock</span>
              )}
            </div>

            {/* WhatsApp CTA */}
            <div className="mt-auto space-y-3">
              <WhatsAppButton
                productName={product.name}
                productUrl={`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/product/${product.slug}`}
                disabled={!inStock}
              />
              {!inStock && (
                <WhatsAppButton
                  productName={product.name}
                  productUrl={`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/product/${product.slug}`}
                  variant="notify"
                />
              )}
            </div>

            {/* Meta */}
            <div className="mt-8 pt-6 border-t border-[hsl(var(--border))] text-xs text-[hsl(var(--muted-foreground))] space-y-1">
              <p>Free delivery on orders above ₹999</p>
              <p>Easy 7-day returns via WhatsApp</p>
            </div>
          </div>
        </div>

        {/* Back link */}
        <div className="mt-16 pt-8 border-t border-[hsl(var(--border))]">
          <Link
            href="/catalog"
            className="inline-flex items-center gap-2 text-sm text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
          >
            <ArrowLeft size={14} />
            Back to catalog
          </Link>
        </div>
      </div>
    </>
  );
}
