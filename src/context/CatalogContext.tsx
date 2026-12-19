import { createContext, useContext, useMemo, type ReactNode } from "react"
import { useQuery } from "@tanstack/react-query"

import {
  CATEGORIES as FALLBACK_CATEGORIES,
  PRODUCTS as FALLBACK_PRODUCTS,
  withProductBenefits,
} from "@/data/catalog"
import { fetchCatalog, type CatalogSource } from "@/services/catalogService"
import { isSupabaseConfigured } from "@/lib/supabase"
import type { Category, Product } from "@/types/product"

/**
 * Catalogue state backed by React Query (5-min stale time): product and
 * category queries are cached/deduped across the whole storefront, and
 * `refetch` (used after admin edits / order placement) invalidates it.
 * On live-fetch error we fall back to the local catalogue + `error`.
 */
type CatalogContextValue = {
  products: Product[]
  categories: Category[]
  loading: boolean
  /** Non-null when the live fetch failed and local data is being shown. */
  error: string | null
  /** "live" = Supabase, "local" = placeholder catalogue (not configured yet). */
  source: CatalogSource
  isLive: boolean
  refetch: () => void
  productBySlug: (slug: string) => Product | undefined
  categoryBySlug: (slug: string) => Category | undefined
  productsByCategory: (slug: string) => Product[]
}

const CatalogContext = createContext<CatalogContextValue | null>(null)

const FALLBACK_WITH_BENEFITS = FALLBACK_PRODUCTS.map(withProductBenefits)

export function CatalogProvider({ children }: { children: ReactNode }) {
  const query = useQuery({
    queryKey: ["catalog"],
    queryFn: fetchCatalog,
    staleTime: 5 * 60_000,
    gcTime: 10 * 60_000,
    retry: 1,
  })

  const products = useMemo<Product[]>(() => {
    if (query.data) return query.data.products
    if (query.isError) return FALLBACK_WITH_BENEFITS
    return []
  }, [query.data, query.isError])

  const categories = useMemo<Category[]>(() => {
    if (query.data) return query.data.categories
    if (query.isError) return FALLBACK_CATEGORIES
    return []
  }, [query.data, query.isError])

  const value = useMemo<CatalogContextValue>(() => {
    const bySlug = new Map(products.map((p) => [p.slug, p]))
    const catBySlug = new Map(categories.map((c) => [c.slug, c]))
    const source: CatalogSource = query.data?.source ?? "local"
    return {
      products,
      categories,
      loading: query.isPending,
      error: query.isError
        ? query.error instanceof Error
          ? query.error.message
          : "Failed to load products from Supabase"
        : null,
      source,
      isLive: source === "live" && isSupabaseConfigured,
      refetch: () => void query.refetch(),
      productBySlug: (slug) => bySlug.get(slug),
      categoryBySlug: (slug) => catBySlug.get(slug),
      productsByCategory: (slug) => products.filter((p) => p.category === slug),
    }
  }, [products, categories, query.data, query.isPending, query.isError, query.error, query])

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

export function useCatalog() {
  const ctx = useContext(CatalogContext)
  if (!ctx) throw new Error("useCatalog must be used inside <CatalogProvider>")
  return ctx
}
