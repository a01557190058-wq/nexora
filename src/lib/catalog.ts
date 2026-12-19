import type { Category, Product } from "@/types/product"
import type { Locale } from "@/i18n"

/**
 * Pure catalogue query logic shared by Shop, Search and header suggestions.
 * All functions take the product/category lists explicitly (sourced from
 * CatalogContext — Supabase when configured, local fallback otherwise).
 * Matches names/descriptions/brands/categories in BOTH locales so Arabic
 * users find English-named products and vice-versa.
 */

export type SortKey = "featured" | "newest" | "price-asc" | "price-desc" | "best-selling"

export type CatalogFilters = {
  category: string | "all"
  minPrice: number
  maxPrice: number
  minRating: number
  inStockOnly: boolean
  preset: "all" | "new" | "best" | "offers"
}

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[ً-ْـ]/g, "") // Arabic diacritics + tatweel
    .replace(/[إأآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, " ")
    .trim()
}

function searchableText(product: Product, categories: Category[]): string {
  const category = categories.find((c) => c.slug === product.category)
  return normalizeText(
    [
      product.name.ar,
      product.name.en,
      product.description.ar,
      product.description.en,
      product.brand ?? "",
      category?.name.ar ?? "",
      category?.name.en ?? "",
      product.category,
    ].join(" "),
  )
}

export function matchesQuery(
  product: Product,
  query: string,
  categories: Category[] = [],
): boolean {
  const q = normalizeText(query)
  if (!q) return true
  const haystack = searchableText(product, categories)
  return q.split(" ").every((word) => haystack.includes(word))
}

export function searchProducts(
  products: Product[],
  categories: Category[],
  query: string,
  limit?: number,
): Product[] {
  const results = products.filter((p) => matchesQuery(p, query, categories))
  const ranked = [...results].sort((a, b) => {
    const aName = normalizeText(a.name.ar + " " + a.name.en)
    const bName = normalizeText(b.name.ar + " " + b.name.en)
    const q = normalizeText(query)
    const aHit = aName.includes(q) ? 0 : 1
    const bHit = bName.includes(q) ? 0 : 1
    return aHit - bHit || b.sales - a.sales
  })
  return limit ? ranked.slice(0, limit) : ranked
}

export function sortProducts(products: Product[], sort: SortKey): Product[] {
  const list = [...products]
  switch (sort) {
    case "newest":
      return list.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    case "price-asc":
      return list.sort((a, b) => a.price - b.price)
    case "price-desc":
      return list.sort((a, b) => b.price - a.price)
    case "best-selling":
      return list.sort((a, b) => b.sales - a.sales)
    case "featured":
    default:
      return list.sort(
        (a, b) =>
          Number(b.isBestSeller ?? false) - Number(a.isBestSeller ?? false) ||
          b.sales - a.sales,
      )
  }
}

export function applyFilters(
  products: Product[],
  categories: Category[],
  filters: CatalogFilters,
  query = "",
): Product[] {
  return products.filter((p) => {
    if (query && !matchesQuery(p, query, categories)) return false
    if (filters.category !== "all" && p.category !== filters.category) return false
    if (p.price < filters.minPrice || p.price > filters.maxPrice) return false
    if (p.rating < filters.minRating) return false
    if (filters.inStockOnly && p.stock <= 0) return false
    if (filters.preset === "new" && !p.isNew) return false
    if (filters.preset === "best" && !p.isBestSeller) return false
    if (
      filters.preset === "offers" &&
      !(p.compareAtPrice != null && p.compareAtPrice > p.price)
    )
      return false
    return true
  })
}

export function localeCategoryName(
  slug: string,
  locale: Locale,
  categories: Category[] = [],
): string {
  const category = categories.find((c) => c.slug === slug)
  return category ? category.name[locale] : slug
}

/* ------------------------------------------------------------ derived lists */

export function bestSellersOf(products: Product[], limit = 8): Product[] {
  return [...products]
    .filter((p) => p.stock > 0)
    .sort((a, b) => b.sales - a.sales)
    .slice(0, limit)
}

export function newArrivalsOf(products: Product[], limit = 4): Product[] {
  return [...products]
    .filter((p) => p.isNew)
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    .slice(0, limit)
}

export function relatedTo(product: Product, products: Product[], limit = 4): Product[] {
  const same = products.filter(
    (p) => p.id !== product.id && p.category === product.category,
  )
  const rest = products.filter(
    (p) => p.id !== product.id && p.category !== product.category && p.isBestSeller,
  )
  return [...same, ...rest].slice(0, limit)
}

export function priceBounds(products: Product[]): { min: number; max: number } {
  if (products.length === 0) return { min: 0, max: 30000 }
  return {
    min: Math.min(...products.map((p) => p.price)),
    max: Math.max(...products.map((p) => p.price)),
  }
}
