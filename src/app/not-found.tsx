import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="text-center">
        <p className="text-xs tracking-[0.3em] uppercase text-[hsl(var(--muted-foreground))] mb-4">
          404
        </p>
        <h1 className="font-display text-6xl md:text-8xl mb-6">Not Found</h1>
        <p className="text-[hsl(var(--muted-foreground))] mb-10 max-w-sm mx-auto">
          This page has moved on. Like a great piece of clothing, some things
          don&apos;t stay forever.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 border border-[hsl(var(--border))] px-8 py-3 text-sm hover:bg-[hsl(var(--secondary))] transition-colors"
        >
          Return home
        </Link>
      </div>
    </div>
  );
}
