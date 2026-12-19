import { createClient, type SupabaseClient } from "@supabase/supabase-js"

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const isSupabaseConfigured = Boolean(url && anonKey)

/**
 * Supabase client. Null until VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY
 * are provided (see .env.example) — the UI runs fine without a backend
 * in this scaffolding stage.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url!, anonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null

if (!isSupabaseConfigured && import.meta.env.DEV) {
  console.info(
    "[NEXORA] Supabase not configured — copy .env.example to .env.local and fill in your project keys.",
  )
}
