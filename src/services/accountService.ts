import { supabase, isSupabaseConfigured } from "@/lib/supabase"

/**
 * Account data: profile + saved addresses.
 * Live mode → `profiles` / `addresses` tables (RLS-guarded).
 * Local/demo mode → localStorage so the account page is fully usable
 * before Supabase keys are added.
 */

export type ProfileData = {
  fullName: string
  phone: string
}

export type SavedAddress = {
  id: string
  label: string
  fullName: string
  phone: string
  governorateSlug: string
  city: string
  addressLine: string
  notes?: string
  isDefault: boolean
  createdAt: string
}

export type AddressDraft = Omit<SavedAddress, "id" | "createdAt">

const PROFILE_KEY = "nexora-profile"
const ADDRESSES_KEY = "nexora-addresses"

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeLocal(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage unavailable */
  }
}

/* -------------------------------------------------------------------- profile */

export async function fetchProfile(
  userId: string | null,
  fallbackName = "",
): Promise<ProfileData> {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return readLocal<ProfileData>(PROFILE_KEY, { fullName: fallbackName, phone: "" })
  }
  const { data, error } = await supabase
    .from("profiles")
    .select("full_name, phone")
    .eq("id", userId)
    .maybeSingle()
  if (error) throw error
  return {
    fullName: (data?.full_name as string | null) || fallbackName,
    phone: (data?.phone as string | null) || "",
  }
}

export async function saveProfile(
  userId: string | null,
  profile: ProfileData,
): Promise<void> {
  if (!isSupabaseConfigured || !supabase || !userId) {
    writeLocal(PROFILE_KEY, profile)
    return
  }
  const { error } = await supabase
    .from("profiles")
    .upsert(
      { id: userId, full_name: profile.fullName, phone: profile.phone || null },
      { onConflict: "id" },
    )
  if (error) throw error
}

/* ------------------------------------------------------------------ addresses */

type AddressRow = {
  id: string
  label: string | null
  full_name: string
  phone: string
  governorate_slug: string
  city: string
  address_line: string
  notes: string | null
  is_default: boolean
  created_at: string
}

function mapAddress(row: AddressRow): SavedAddress {
  return {
    id: row.id,
    label: row.label ?? "",
    fullName: row.full_name,
    phone: row.phone,
    governorateSlug: row.governorate_slug,
    city: row.city,
    addressLine: row.address_line,
    notes: row.notes ?? undefined,
    isDefault: row.is_default,
    createdAt: row.created_at,
  }
}

export async function fetchAddresses(userId: string | null): Promise<SavedAddress[]> {
  if (!isSupabaseConfigured || !supabase || !userId) {
    await sleep(200)
    return readLocal<SavedAddress[]>(ADDRESSES_KEY, [])
  }
  const { data, error } = await supabase
    .from("addresses")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: true })
  if (error) throw error
  return ((data ?? []) as unknown as AddressRow[]).map(mapAddress)
}

export async function addAddress(
  userId: string | null,
  draft: AddressDraft,
): Promise<SavedAddress> {
  if (!isSupabaseConfigured || !supabase || !userId) {
    await sleep(250)
    const created: SavedAddress = {
      ...draft,
      id: `local-addr-${Date.now()}`,
      createdAt: new Date().toISOString(),
    }
    const all = readLocal<SavedAddress[]>(ADDRESSES_KEY, [])
    const next = created.isDefault
      ? [created, ...all.map((a) => ({ ...a, isDefault: false }))]
      : [...all, created]
    writeLocal(ADDRESSES_KEY, next)
    return created
  }

  if (draft.isDefault) {
    await supabase
      .from("addresses")
      .update({ is_default: false })
      .eq("user_id", userId)
  }
  const { data, error } = await supabase
    .from("addresses")
    .insert({
      user_id: userId,
      label: draft.label || null,
      full_name: draft.fullName,
      phone: draft.phone,
      governorate_slug: draft.governorateSlug,
      city: draft.city,
      address_line: draft.addressLine,
      notes: draft.notes || null,
      is_default: draft.isDefault,
    })
    .select("*")
    .single()
  if (error) throw error
  return mapAddress(data as unknown as AddressRow)
}

export async function deleteAddress(userId: string | null, id: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase || !userId) {
    const all = readLocal<SavedAddress[]>(ADDRESSES_KEY, []).filter((a) => a.id !== id)
    writeLocal(ADDRESSES_KEY, all)
    return
  }
  const { error } = await supabase.from("addresses").delete().eq("id", id)
  if (error) throw error
}
