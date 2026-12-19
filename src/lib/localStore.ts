/** Tiny typed localStorage helpers for demo-mode stores (admin data
 *  edited in the browser before a Supabase project is connected). */
export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function writeJSON(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage unavailable (private mode / quota) */
  }
}

export const ADMIN_KEYS = {
  products: "nexora-admin-products",
  categories: "nexora-admin-categories",
  discounts: "nexora-admin-discounts",
  shipping: "nexora-admin-shipping",
  settings: "nexora-store-settings",
  demoOrders: "nexora-admin-demo-orders",
} as const
