import type { LocalizedText } from "@/types/product"

/**
 * Egyptian governorates + shipping fees.
 * Source of truth live: `shipping_rates` table (see supabase/checkout_migration.sql).
 * FALLBACK_RATES mirrors the seed so checkout works in local/demo mode and
 * while the live fetch is in flight.
 */
export type Governorate = {
  slug: string
  name: LocalizedText
  /** EGP fee for orders below the free-shipping threshold. */
  fee: number
  /** False = governorate not offered (admin-controlled). */
  isActive?: boolean
}

export const GOVERNORATES: Governorate[] = [
  { slug: "cairo", name: { ar: "القاهرة", en: "Cairo" }, fee: 40 },
  { slug: "giza", name: { ar: "الجيزة", en: "Giza" }, fee: 40 },
  { slug: "qalyubia", name: { ar: "القليوبية", en: "Qalyubia" }, fee: 40 },
  { slug: "alexandria", name: { ar: "الإسكندرية", en: "Alexandria" }, fee: 50 },
  { slug: "monufia", name: { ar: "المنوفية", en: "Monufia" }, fee: 50 },
  { slug: "beheira", name: { ar: "البحيرة", en: "Beheira" }, fee: 55 },
  { slug: "dakahlia", name: { ar: "الدقهلية", en: "Dakahlia" }, fee: 55 },
  { slug: "sharqia", name: { ar: "الشرقية", en: "Sharqia" }, fee: 55 },
  { slug: "gharbia", name: { ar: "الغربية", en: "Gharbia" }, fee: 55 },
  { slug: "kafrelshiekh", name: { ar: "كفر الشيخ", en: "Kafr El Sheikh" }, fee: 60 },
  { slug: "damietta", name: { ar: "دمياط", en: "Damietta" }, fee: 60 },
  { slug: "ismailia", name: { ar: "الإسماعيلية", en: "Ismailia" }, fee: 60 },
  { slug: "portsaid", name: { ar: "بورسعيد", en: "Port Said" }, fee: 60 },
  { slug: "suez", name: { ar: "السويس", en: "Suez" }, fee: 60 },
  { slug: "fayoum", name: { ar: "الفيوم", en: "Fayoum" }, fee: 60 },
  { slug: "benisuef", name: { ar: "بني سويف", en: "Beni Suef" }, fee: 60 },
  { slug: "minya", name: { ar: "المنيا", en: "Minya" }, fee: 65 },
  { slug: "asyut", name: { ar: "أسيوط", en: "Assiut" }, fee: 70 },
  { slug: "sohag", name: { ar: "سوهاج", en: "Sohag" }, fee: 70 },
  { slug: "qena", name: { ar: "قنا", en: "Qena" }, fee: 70 },
  { slug: "luxor", name: { ar: "الأقصر", en: "Luxor" }, fee: 75 },
  { slug: "aswan", name: { ar: "أسوان", en: "Aswan" }, fee: 75 },
  { slug: "redsea", name: { ar: "البحر الأحمر", en: "Red Sea" }, fee: 75 },
  { slug: "matrouh", name: { ar: "مطروح", en: "Matrouh" }, fee: 80 },
  { slug: "northsinai", name: { ar: "شمال سيناء", en: "North Sinai" }, fee: 80 },
  { slug: "southsinai", name: { ar: "جنوب سيناء", en: "South Sinai" }, fee: 80 },
  { slug: "newvalley", name: { ar: "الوادي الجديد", en: "New Valley" }, fee: 80 },
]

export type ShippingRate = Governorate

export function rateForGovernorate(
  slug: string,
  rates: ShippingRate[] = GOVERNORATES,
): ShippingRate | undefined {
  return rates.find((r) => r.slug === slug)
}

export function governorateName(
  slug: string,
  locale: "ar" | "en",
  rates: ShippingRate[] = GOVERNORATES,
): string {
  return rates.find((r) => r.slug === slug)?.name[locale] ?? slug
}

/** Egyptian mobile numbers: 01xxxxxxxxx (11 digits, spaces ignored). */
export function isValidEgyptianPhone(value: string): boolean {
  return /^01\d{9}$/.test(value.replace(/\s+/g, ""))
}

export function normalizeEgyptianPhone(value: string): string {
  return value.replace(/\s+/g, "")
}
