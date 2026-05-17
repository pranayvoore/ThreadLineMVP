import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: {
    default: "THREADLINE — Premium Fashion Catalog",
    template: "%s | THREADLINE",
  },
  description:
    "Discover curated fashion. Minimal, modern, and made for you. Browse our catalog and inquire directly via WhatsApp.",
  keywords: ["fashion", "clothing", "catalog", "online store", "minimal fashion"],
  openGraph: {
    type: "website",
    siteName: "THREADLINE",
    title: "THREADLINE — Premium Fashion Catalog",
    description: "Curated fashion. Minimal, modern, made for you.",
  },
  twitter: {
    card: "summary_large_image",
    title: "THREADLINE",
    description: "Curated fashion. Minimal, modern, made for you.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#f7f4f0",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        <Header />
        <main className="min-h-screen">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
