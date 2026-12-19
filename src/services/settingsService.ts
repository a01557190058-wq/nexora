import { ADMIN_KEYS, readJSON, writeJSON } from "@/lib/localStore"
import { supabase, isSupabaseConfigured } from "@/lib/supabase"

/** Store settings singleton (`store_settings` id=1 / localStorage in demo). */
export type StoreSettings = {
  nameAr: string
  nameEn: string
  logoUrl: string
  contactEmail: string
  contactPhone: string
  addressAr: string
  addressEn: string
  socialFacebook: string
  socialInstagram: string
  socialX: string
  socialYoutube: string
  socialTiktok: string
}

export const DEFAULT_SETTINGS: StoreSettings = {
  nameAr: "NEXORA",
  nameEn: "NEXORA",
  logoUrl: "",
  contactEmail: "support@nexora.eg",
  contactPhone: "19999",
  addressAr: "القاهرة، مصر",
  addressEn: "Cairo, Egypt",
  socialFacebook: "https://facebook.com",
  socialInstagram: "https://instagram.com",
  socialX: "https://x.com",
  socialYoutube: "https://youtube.com",
  socialTiktok: "https://tiktok.com",
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

type SettingsRow = Partial<Record<string, string | null>>

function mapRow(row: SettingsRow): StoreSettings {
  return {
    nameAr: row.name_ar || DEFAULT_SETTINGS.nameAr,
    nameEn: row.name_en || DEFAULT_SETTINGS.nameEn,
    logoUrl: row.logo_url ?? "",
    contactEmail: row.contact_email || DEFAULT_SETTINGS.contactEmail,
    contactPhone: row.contact_phone || DEFAULT_SETTINGS.contactPhone,
    addressAr: row.address_ar || DEFAULT_SETTINGS.addressAr,
    addressEn: row.address_en || DEFAULT_SETTINGS.addressEn,
    socialFacebook: row.social_facebook || DEFAULT_SETTINGS.socialFacebook,
    socialInstagram: row.social_instagram || DEFAULT_SETTINGS.socialInstagram,
    socialX: row.social_x || DEFAULT_SETTINGS.socialX,
    socialYoutube: row.social_youtube || DEFAULT_SETTINGS.socialYoutube,
    socialTiktok: row.social_tiktok || DEFAULT_SETTINGS.socialTiktok,
  }
}

export async function fetchStoreSettings(): Promise<StoreSettings> {
  if (!isSupabaseConfigured || !supabase) {
    return { ...DEFAULT_SETTINGS, ...readJSON<Partial<StoreSettings>>(ADMIN_KEYS.settings, {}) }
  }
  const { data, error } = await supabase
    .from("store_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle()
  if (error || !data) return DEFAULT_SETTINGS
  return mapRow(data as SettingsRow)
}

export async function saveStoreSettings(settings: StoreSettings): Promise<StoreSettings> {
  if (!isSupabaseConfigured || !supabase) {
    await sleep(250)
    writeJSON(ADMIN_KEYS.settings, settings)
    return settings
  }
  const { data, error } = await supabase
    .from("store_settings")
    .upsert(
      {
        id: 1,
        name_ar: settings.nameAr,
        name_en: settings.nameEn,
        logo_url: settings.logoUrl || null,
        contact_email: settings.contactEmail,
        contact_phone: settings.contactPhone,
        address_ar: settings.addressAr,
        address_en: settings.addressEn,
        social_facebook: settings.socialFacebook,
        social_instagram: settings.socialInstagram,
        social_x: settings.socialX,
        social_youtube: settings.socialYoutube,
        social_tiktok: settings.socialTiktok,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    )
    .select("*")
    .single()
  if (error) throw error
  return mapRow(data as SettingsRow)
}
