import type { Metadata } from "next";
import Link from "next/link";
import { getFeaturedProducts } from "@/lib/services/products";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "THREADLINE — Premium Fashion Catalog",
};

// Revalidate every 5 minutes
export const revalidate = 300;

export default async function HomePage() {
  const featured = await getFeaturedProducts(8);

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-[hsl(20,8%,10%)] text-white min-h-[70vh] flex items-end">
        {/* Background texture */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(ellipse at 20% 50%, hsl(28,60%,40%) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, hsl(200,30%,30%) 0%, transparent 50%)",
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 pt-24 md:pb-24 md:pt-32">
          <div className="max-w-2xl">
            <p className="text-xs tracking-[0.3em] uppercase text-white/50 mb-6 font-body animate-fade-in">
              New Collection
            </p>
            <h1
              className="font-display text-[clamp(3rem,8vw,7rem)] leading-[0.95] mb-8"
              style={{ animationDelay: "0.1s" }}
            >
              Dress with
              <br />
              <em className="italic text-amber-400/90">intention.</em>
            </h1>
            <p className="text-white/60 text-lg max-w-md mb-10 font-light">
              Curated pieces that speak quietly and last forever. Browse our
              catalog and reach us directly on WhatsApp.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/catalog"
                className="inline-flex items-center gap-2 bg-white text-black px-8 py-3.5 text-sm tracking-wide font-medium hover:bg-amber-50 transition-colors"
              >
                Shop Now
                <ArrowRight size={16} />
              </Link>
              <Link
                href="/catalog?category=new"
                className="inline-flex items-center gap-2 border border-white/30 px-8 py-3.5 text-sm tracking-wide hover:border-white/70 transition-colors"
              >
                New Arrivals
              </Link>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 right-8 hidden md:flex flex-col items-center gap-2 text-white/30">
          <span className="text-[10px] tracking-[0.2em] uppercase rotate-90 origin-center">scroll</span>
          <div className="w-px h-12 bg-white/20 mt-2" />
        </div>
      </section>

      {/* ── Category Strip ────────────────────────────────────── */}
      <section className="border-b border-[hsl(var(--border))]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex overflow-x-auto gap-0 scrollbar-hide">
            {["All Pieces", "Tops", "Bottoms", "Outerwear", "Hoodies", "Accessories"].map(
              (cat) => (
                <Link
                  key={cat}
                  href={cat === "All Pieces" ? "/catalog" : `/catalog?category=${cat}`}
                  className="flex-shrink-0 px-6 py-4 text-xs tracking-[0.2em] uppercase text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] border-b-2 border-transparent hover:border-[hsl(var(--foreground))] transition-all whitespace-nowrap"
                >
                  {cat}
                </Link>
              )
            )}
          </div>
        </div>
      </section>

      {/* ── Featured Products ─────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-xs tracking-[0.3em] uppercase text-[hsl(var(--muted-foreground))] mb-2">
              Featured
            </p>
            <h2 className="font-display text-4xl md:text-5xl">Latest Arrivals</h2>
          </div>
          <Link
            href="/catalog"
            className="hidden md:inline-flex items-center gap-2 text-sm text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
          >
            View all <ArrowRight size={14} />
          </Link>
        </div>

        {featured.length > 0 ? (
          <ProductGrid products={featured} />
        ) : (
          <div className="text-center py-24 text-[hsl(var(--muted-foreground))]">
            <p className="font-display text-3xl mb-3">Collection loading...</p>
            <p className="text-sm">New pieces are on their way.</p>
          </div>
        )}

        <div className="mt-10 text-center md:hidden">
          <Link
            href="/catalog"
            className="inline-flex items-center gap-2 border border-[hsl(var(--border))] px-8 py-3 text-sm tracking-wide hover:bg-[hsl(var(--secondary))] transition-colors"
          >
            View all pieces <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      {/* ── Brand Statement ───────────────────────────────────── */}
      <section className="bg-[hsl(var(--secondary))] py-20 md:py-28">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <p className="text-xs tracking-[0.3em] uppercase text-[hsl(var(--muted-foreground))] mb-6">
            Our Philosophy
          </p>
          <h2 className="font-display text-4xl md:text-6xl text-balance leading-tight mb-8">
            Fashion that earns its place in your wardrobe.
          </h2>
          <p className="text-[hsl(var(--muted-foreground))] text-base leading-relaxed max-w-xl mx-auto">
            Every piece in our catalog is chosen for longevity, quality, and
            versatility. We believe clothing should be bought less and worn more.
          </p>
        </div>
      </section>

      {/* ── WhatsApp CTA ──────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="border border-[hsl(var(--border))] p-8 md:p-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div>
            <h2 className="font-display text-3xl md:text-4xl mb-3">
              Questions? Just WhatsApp us.
            </h2>
            <p className="text-[hsl(var(--muted-foreground))] max-w-md">
              We respond within minutes. Ask about sizing, availability, or
              anything else.
            </p>
          </div>
          <a
            href={`https://wa.me/${(process.env.NEXT_PUBLIC_WHATSAPP_DISPLAY_NUMBER ?? "").replace(/[^\d]/g, "")}?text=Hi! I'd like to know more about your collection.`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-shrink-0 inline-flex items-center gap-3 bg-[#25D366] text-white px-8 py-3.5 text-sm font-medium tracking-wide hover:bg-[#1ebe57] transition-colors"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
            </svg>
            Chat on WhatsApp
          </a>
        </div>
      </section>
    </>
  );
}
