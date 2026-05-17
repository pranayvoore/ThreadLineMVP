import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

// ── Browser / public client ───────────────────────────────────
export function createBrowserClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

// ── Server / admin client (service role) ─────────────────────
// NEVER expose this to the browser
export function createServerClient() {
  if (typeof window !== "undefined") {
    throw new Error("createServerClient must only be called on the server");
  }
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}
