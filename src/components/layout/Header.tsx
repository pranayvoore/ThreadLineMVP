"use client";

import Link from "next/link";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { useState, useCallback, Suspense } from "react";
import { Search, X, Menu } from "lucide-react";

function SearchBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState(searchParams.get("search") ?? "");

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (query.trim()) {
        router.push(`/catalog?search=${encodeURIComponent(query.trim())}`);
        setIsOpen(false);
      }
    },
    [query, router]
  );

  if (isOpen) {
    return (
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-b border-[hsl(var(--foreground))] pb-0.5"
      >
        <input
          autoFocus
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search pieces..."
          className="bg-transparent text-sm outline-none w-48 placeholder:text-[hsl(var(--muted-foreground))]"
        />
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
        >
          <X size={14} />
        </button>
      </form>
    );
  }

  return (
    <button
      onClick={() => setIsOpen(true)}
      aria-label="Search"
      className="text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
    >
      <Search size={18} />
    </button>
  );
}

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/catalog", label: "Shop" },
    { href: "/catalog?category=chudidhar", label: "Chudidhar" },
    { href: "/catalog?category=sarees", label: "Sarees" },
    { href: "/catalog?category=indo-western", label: "Indo-Western" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[hsl(var(--background)/0.95)] backdrop-blur-sm border-b border-[hsl(var(--border))]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            href="/"
            className="font-display text-2xl tracking-tight hover:opacity-70 transition-opacity bg-gradient-to-r from-[hsl(var(--primary))] to-[hsl(var(--accent))] bg-clip-text text-transparent"
          >
            CHEERA KATHALU
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-xs tracking-[0.15em] uppercase transition-colors ${
                  pathname === link.href.split("?")[0]
                    ? "text-[hsl(var(--foreground))]"
                    : "text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-4">
            <Suspense fallback={<Search size={18} className="opacity-30" />}>
              <SearchBar />
            </Suspense>

            {/* Mobile menu button */}
            <button
              className="md:hidden text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileOpen && (
          <nav className="md:hidden border-t border-[hsl(var(--border))] py-4 flex flex-col gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-xs tracking-[0.2em] uppercase text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
