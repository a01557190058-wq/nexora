import type { Locale } from "@/i18n"

/**
 * Domain types for the catalogue — shaped to mirror the Supabase
 * `products` / `categories` tables defined in supabase/schema.sql.
 * Prices are EGP pounds as numbers (e.g. 1250) formatted with formatEGP().
 */
export type LocalizedText = Record<Locale, string>

export type ProductColor = {
  /** Stable value, also used in the cart line id. */
  id: string
  name: LocalizedText
  /** CSS hex swatch. */
  value: string
}

export type ProductSpec = {
  label: LocalizedText
  value: LocalizedText
}

export type Product = {
  id: string
  slug: string
  name: LocalizedText
  description: LocalizedText
  /** Short benefit bullets shown under the description (3–4 items). */
  benefits?: LocalizedText[]
  brand?: string
  /** Category slug (see CATEGORIES in data/catalog.ts). */
  category: string
  price: number
  compareAtPrice?: number | null
  image: string
  /** Gallery images (image is always the first). */
  images?: string[]
  rating: number
  reviewsCount: number
  /** Units sold — drives "best sellers" sort & home carousel. */
  sales: number
  stock: number
  sizes?: string[]
  colors?: ProductColor[]
  specs?: ProductSpec[]
  isNew?: boolean
  isBestSeller?: boolean
  /** False = hidden from storefront (admin-controlled). Defaults to active. */
  isActive?: boolean
  createdAt: string
}

export type Category = {
  slug: string
  name: LocalizedText
  description: LocalizedText
  image: string
}

export type Review = {
  id: string
  productId: string
  author: LocalizedText
  rating: number
  date: string
  title: LocalizedText
  body: LocalizedText
  verified: boolean
}

/** Pick the localized value for the active locale. */
export function localized(text: LocalizedText, locale: Locale): string {
  return text[locale]
}

/** @deprecated convenience — prefer localized(product.name, locale). */
export function productName(product: Product, locale: Locale): string {
  return product.name[locale]
}
