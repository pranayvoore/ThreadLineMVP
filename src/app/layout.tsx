import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AnimatedSaree } from "@/components/layout/AnimatedSaree";

export const metadata: Metadata = {
  title: {
    default: "CHEERA KATHALU — Authentic Indian Ethnic Wear",
    template: "%s | CHEERA KATHALU",
  },
  description:
    "Celebrate tradition with modern grace. Discover exquisite chudidhar dresses, sarees, and Indo-western collections crafted for the contemporary Indian woman. Shop authentic ethnic wear with a vibrant story.",
  keywords: ["chudidhar", "sarees", "ethnic wear", "indo-western", "women dresses", "traditional clothing", "Indian fashion"],
  openGraph: {
    type: "website",
    siteName: "CHEERA KATHALU",
    title: "CHEERA KATHALU — Authentic Indian Ethnic Wear",
    description: "Celebrate tradition with modern grace. Authentic ethnic wear for the contemporary woman.",
  },
  twitter: {
    card: "summary_large_image",
    title: "CHEERA KATHALU",
    description: "Celebrate tradition with modern grace. Authentic ethnic wear collection.",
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
        <AnimatedSaree />
        <Header />
        <main className="min-h-screen">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
