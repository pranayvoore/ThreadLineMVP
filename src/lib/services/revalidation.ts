// ─────────────────────────────────────────────────────────────
// ISR Revalidation Service
// Triggers Next.js on-demand revalidation after product changes
// ─────────────────────────────────────────────────────────────

const REVALIDATION_SECRET = process.env.REVALIDATION_SECRET!;
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export async function revalidateCatalog(slug?: string): Promise<void> {
  const paths = ["/", "/catalog"];
  if (slug) paths.push(`/product/${slug}`);

  // Fire and forget — don't block the webhook response
  for (const path of paths) {
    fetch(`${APP_URL}/api/revalidate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${REVALIDATION_SECRET}`,
      },
      body: JSON.stringify({ path }),
    }).catch((err) => {
      console.error(`[Revalidation] Failed to revalidate ${path}:`, err);
    });
  }
}
