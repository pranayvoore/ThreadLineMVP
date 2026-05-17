import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// ── Tailwind class merge ──────────────────────────────────────
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ── Slug generation ───────────────────────────────────────────
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ── Price formatting ──────────────────────────────────────────
export function formatPrice(price: number, currency = "INR"): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

// ── WhatsApp message builder ──────────────────────────────────
export function buildWhatsAppInquiryUrl(
  phoneNumber: string,
  productName: string,
  productUrl: string
): string {
  const message = encodeURIComponent(
    `Hi! I'm interested in: *${productName}*\n${productUrl}\n\nCould you share more details?`
  );
  // Remove any non-digit chars except leading +
  const clean = phoneNumber.replace(/[^\d+]/g, "");
  return `https://wa.me/${clean}?text=${message}`;
}

// ── Truncate text ─────────────────────────────────────────────
export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length).trim() + "…";
}

// ── Extract media URLs from Twilio payload ────────────────────
export function extractMediaUrls(
  body: Record<string, string | undefined>
): string[] {
  const urls: string[] = [];
  const numMedia = parseInt(body["NumMedia"] ?? "0", 10);
  for (let i = 0; i < numMedia && i < 10; i++) {
    const url = body[`MediaUrl${i}`];
    if (url) urls.push(url);
  }
  return urls;
}

// ── Normalize phone number ────────────────────────────────────
export function normalizePhoneNumber(from: string): string {
  // Twilio sends "whatsapp:+919876543210" — strip prefix
  return from.replace(/^whatsapp:/, "");
}

// ── Validate authorized sender ────────────────────────────────
export function isAuthorizedSender(phoneNumber: string): boolean {
  const authorized = (process.env.AUTHORIZED_WHATSAPP_NUMBERS ?? "")
    .split(",")
    .map((n) => n.trim())
    .filter(Boolean);
  const normalized = normalizePhoneNumber(phoneNumber);
  return authorized.includes(normalized);
}
