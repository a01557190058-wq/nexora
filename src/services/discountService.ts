import { supabase, isSupabaseConfigured } from "@/lib/supabase"
import { ADMIN_KEYS, readJSON, writeJSON } from "@/lib/localStore"
import type { ResolvedDiscount } from "@/lib/cart"

/**
 * Discount codes: Supabase `discount_codes` table when configured
 * (admin-managed, RLS-protected), localStorage catalogue otherwise.
 * Supports percentage and fixed-amount codes with expiry + usage limits.
 */
export type DiscountCode = {
  id: string
  code: string
  description: string
  type: "percent" | "fixed"
  value: number
  minOrderAmount: number | null
  maxUses: number | null
  usedCount: number
  startsAt: string | null
  expiresAt: string | null
  isActive: boolean
  createdAt: string
}

export const DEFAULT_DISCOUNT_CODES: DiscountCode[] = [
  {
    id: "default-nexora10",
    code: "NEXORA10",
    description: "",
    type: "percent",
    value: 10,
    minOrderAmount: null,
    maxUses: null,
    usedCount: 0,
    startsAt: null,
    expiresAt: null,
    isActive: true,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "default-welcome15",
    code: "WELCOME15",
    description: "",
    type: "percent",
    value: 15,
    minOrderAmount: null,
    maxUses: null,
    usedCount: 0,
    startsAt: null,
    expiresAt: null,
    isActive: true,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
]

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

export function readLocalDiscountCodes(): DiscountCode[] {
  const stored = readJSON<DiscountCode[]>(ADMIN_KEYS.discounts, [])
  return Array.isArray(stored) && stored.length ? stored : DEFAULT_DISCOUNT_CODES
}

function writeLocalDiscountCodes(codes: DiscountCode[]) {
  writeJSON(ADMIN_KEYS.discounts, codes)
}

export function isCodeCurrentlyValid(code: DiscountCode, now = new Date()): boolean {
  if (!code.isActive) return false
  if (code.startsAt && new Date(code.startsAt) > now) return false
  if (code.expiresAt && new Date(code.expiresAt) <= now) return false
  if (code.maxUses != null && code.usedCount >= code.maxUses) return false
  return true
}

type CodeRow = {
  id: string
  code: string
  description: string | null
  type: "percent" | "fixed"
  value: number | string
  min_order_amount: number | string | null
  max_uses: number | null
  used_count: number
  starts_at: string | null
  expires_at: string | null
  is_active: boolean
  created_at: string
}

function mapRow(row: CodeRow): DiscountCode {
  return {
    id: row.id,
    code: row.code,
    description: row.description ?? "",
    type: row.type,
    value: Number(row.value),
    minOrderAmount: row.min_order_amount == null ? null : Number(row.min_order_amount),
    maxUses: row.max_uses,
    usedCount: row.used_count,
    startsAt: row.starts_at,
    expiresAt: row.expires_at,
    isActive: row.is_active,
    createdAt: row.created_at,
  }
}

function toRow(code: Omit<DiscountCode, "id" | "usedCount" | "createdAt">) {
  return {
    code: code.code.toUpperCase(),
    description: code.description || null,
    type: code.type,
    value: code.value,
    min_order_amount: code.minOrderAmount,
    max_uses: code.maxUses,
    starts_at: code.startsAt,
    expires_at: code.expiresAt,
    is_active: code.isActive,
  }
}

export async function fetchDiscountCodes(): Promise<DiscountCode[]> {
  if (!isSupabaseConfigured || !supabase) {
    await sleep(150)
    return readLocalDiscountCodes()
  }
  const { data, error } = await supabase
    .from("discount_codes")
    .select("*")
    .order("created_at", { ascending: false })
  if (error) throw error
  return ((data ?? []) as unknown as CodeRow[]).map(mapRow)
}

/** Active + in-window codes usable at checkout (for CartContext). */
export async function fetchActiveDiscountCodes(): Promise<DiscountCode[]> {
  const all = await fetchDiscountCodes().catch(() => readLocalDiscountCodes())
  return all.filter((c) => isCodeCurrentlyValid(c))
}

export async function saveDiscountCode(
  input: Omit<DiscountCode, "id" | "usedCount" | "createdAt"> & { id?: string },
): Promise<DiscountCode> {
  if (!isSupabaseConfigured || !supabase) {
    await sleep(200)
    const codes = readLocalDiscountCodes()
    const normalized = { ...input, code: input.code.trim().toUpperCase() }
    if (normalized.id) {
      const next = codes.map((c) =>
        c.id === normalized.id ? { ...c, ...normalized, id: c.id } : c,
      )
      writeLocalDiscountCodes(next)
      return next.find((c) => c.id === normalized.id) ?? (next[0] as DiscountCode)
    }
    const created: DiscountCode = {
      ...normalized,
      id: `local-code-${Date.now()}`,
      usedCount: 0,
      createdAt: new Date().toISOString(),
    }
    writeLocalDiscountCodes([created, ...codes])
    return created
  }

  if (input.id) {
    const { data, error } = await supabase
      .from("discount_codes")
      .update(toRow(input))
      .eq("id", input.id)
      .select("*")
      .single()
    if (error) throw error
    return mapRow(data as unknown as CodeRow)
  }
  const { data, error } = await supabase
    .from("discount_codes")
    .insert(toRow(input))
    .select("*")
    .single()
  if (error) throw error
  return mapRow(data as unknown as CodeRow)
}

export async function deleteDiscountCode(id: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    await sleep(150)
    writeLocalDiscountCodes(readLocalDiscountCodes().filter((c) => c.id !== id))
    return
  }
  const { error } = await supabase.from("discount_codes").delete().eq("id", id)
  if (error) throw error
}

export async function setDiscountCodeActive(id: string, active: boolean): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const codes = readLocalDiscountCodes().map((c) =>
      c.id === id ? { ...c, isActive: active } : c,
    )
    writeLocalDiscountCodes(codes)
    return
  }
  const { error } = await supabase
    .from("discount_codes")
    .update({ is_active: active })
    .eq("id", id)
  if (error) throw error
}

/** Best-effort usage increment after an order is placed. */
export async function incrementDiscountUsage(code: string | null): Promise<void> {
  if (!code) return
  try {
    if (!isSupabaseConfigured || !supabase) {
      const codes = readLocalDiscountCodes().map((c) =>
        c.code.toUpperCase() === code.toUpperCase()
          ? { ...c, usedCount: c.usedCount + 1 }
          : c,
      )
      writeLocalDiscountCodes(codes)
      return
    }
    await supabase.rpc("increment_discount_usage", { p_code: code })
  } catch {
    /* usage counting must never block checkout */
  }
}

/**
 * Resolve a typed code against the subtotal.
 * Returns the discount to apply, or null when invalid/unavailable.
 */
export function resolveDiscount(
  rawCode: string,
  codes: DiscountCode[],
  subtotal: number,
): (ResolvedDiscount & { code: DiscountCode }) | null {
  const normalized = rawCode.trim().toUpperCase()
  if (!normalized) return null
  const found = codes.find((c) => c.code.toUpperCase() === normalized)
  if (!found || !isCodeCurrentlyValid(found)) return null
  if (found.minOrderAmount != null && subtotal < found.minOrderAmount) return null
  return {
    type: found.type,
    value: found.value,
    code: found,
  }
}
