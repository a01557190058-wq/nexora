import { useEffect, useMemo, useRef, useState } from "react"
import { ChevronDown, SearchX, SlidersHorizontal, X } from "lucide-react"

import { Breadcrumb } from "@/components/common/Breadcrumb"
import { DataErrorBanner } from "@/components/common/DataErrorBanner"
import { Pagination } from "@/components/common/Pagination"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet"
import { useCatalog } from "@/context/CatalogContext"
import { useLanguage } from "@/context/LanguageContext"
import {
  applyFilters,
  priceBounds,
  sortProducts,
  type CatalogFilters,
  type SortKey,
} from "@/lib/catalog"
import { cn } from "@/lib/utils"
import { FilterSidebar } from "./FilterSidebar"
import { ProductCard, ProductCardSkeleton } from "@/components/product/ProductCard"

const PAGE_SIZE = 9

type CatalogPageProps = {
  /** Breadcrumb trail (labels already localized by caller). */
  crumbs: { label: string; to?: string }[]
  title: string
  subtitle?: string
  initialCategory?: string
  initialPreset?: CatalogFilters["preset"]
  /** When set, results are scoped to this search query (search mode). */
  query?: string
  /** Hide the category filter group (search mode). */
  hideCategories?: boolean
  emptyTitle?: string
  emptyBody?: string
}

export function CatalogPage({
  crumbs,
  title,
  subtitle,
  initialCategory = "all",
  initialPreset = "all",
  query = "",
  hideCategories = false,
  emptyTitle,
  emptyBody,
}: CatalogPageProps) {
  const { dict, isRTL } = useLanguage()
  const { products, categories, loading, error, refetch } = useCatalog()
  const bounds = useMemo(() => priceBounds(products), [products])
  const boundsReady = useRef(false)

  const [filters, setFilters] = useState<CatalogFilters>({
    category: initialCategory,
    minPrice: 0,
    maxPrice: Number.MAX_SAFE_INTEGER,
    minRating: 0,
    inStockOnly: false,
    preset: initialPreset,
  })
  const [sort, setSort] = useState<SortKey>(
    initialPreset === "best" ? "best-selling" : "featured",
  )
  const [page, setPage] = useState(1)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  // Initialise the price range to the catalogue bounds once data arrives.
  useEffect(() => {
    if (loading || boundsReady.current || products.length === 0) return
    boundsReady.current = true
    setFilters((f) => ({ ...f, minPrice: bounds.min, maxPrice: bounds.max }))
  }, [loading, products.length, bounds.min, bounds.max])

  // Reset to first page whenever the query changes (search-as-you-type).
  useEffect(() => {
    setPage(1)
  }, [query])

  const filtered = useMemo(
    () => applyFilters(products, categories, filters, query),
    [products, categories, filters, query],
  )
  const sorted = useMemo(() => sortProducts(filtered, sort), [filtered, sort])

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageItems = sorted.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const updateFilters = (next: CatalogFilters) => {
    setFilters(next)
    setPage(1)
  }

  const presetLabel =
    filters.preset === "new"
      ? dict.shop.presetNew
      : filters.preset === "best"
        ? dict.shop.presetBest
        : filters.preset === "offers"
          ? dict.shop.presetOffers
          : null

  const sortOptions: { value: SortKey; label: string }[] = [
    { value: "featured", label: dict.shop.featured },
    { value: "newest", label: dict.shop.newest },
    { value: "best-selling", label: dict.shop.bestSelling },
    { value: "price-asc", label: dict.shop.priceAsc },
    { value: "price-desc", label: dict.shop.priceDesc },
  ]

  return (
    <section className="container-nexora py-6 sm:py-10">
      <Breadcrumb items={crumbs} />
      {error && <DataErrorBanner onRetry={refetch} message={error} />}

      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{title}</h1>
          {subtitle && (
            <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
          )}
        </div>
        <p className="text-sm font-semibold text-muted-foreground" aria-live="polite">
          <span className="font-num font-bold text-foreground">{sorted.length}</span>{" "}
          {dict.shop.results}
        </p>
      </div>

      {presetLabel && (
        <div className="mb-5 flex items-center gap-2">
          <span className="text-xs font-bold text-muted-foreground">
            {dict.shop.activePreset}:
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-extrabold text-primary-foreground">
            {presetLabel}
            <button
              type="button"
              aria-label={dict.shop.clearFilters}
              className="rounded-full p-0.5 transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              onClick={() => updateFilters({ ...filters, preset: "all" })}
            >
              <X className="size-3" aria-hidden />
            </button>
          </span>
        </div>
      )}

      <div className="flex items-start gap-6">
        {/* Sidebar — desktop */}
        <aside className="sticky top-36 hidden w-64 shrink-0 lg:block xl:w-72">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <h2 className="mb-5 flex items-center gap-2 text-base font-extrabold">
              <SlidersHorizontal className="size-4.5 text-primary" aria-hidden />
              {dict.shop.filters}
            </h2>
            <FilterSidebar
              filters={filters}
              onChange={updateFilters}
              showCategories={!hideCategories}
            />
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {/* Toolbar: mobile filters + sort */}
          <div className="mb-5 flex items-center justify-between gap-3">
            <Button
              variant="outline"
              className="rounded-xl lg:hidden"
              onClick={() => setMobileFiltersOpen(true)}
            >
              <SlidersHorizontal aria-hidden />
              {dict.shop.filters}
            </Button>

            <div className="relative ms-auto">
              <label htmlFor="catalog-sort" className="sr-only">
                {dict.shop.sortLabel}
              </label>
              <select
                id="catalog-sort"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value as SortKey)
                  setPage(1)
                }}
                className={cn(
                  "h-10 cursor-pointer appearance-none rounded-xl border border-input bg-background pe-9 ps-3.5 text-sm font-bold shadow-soft transition-colors duration-150",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                )}
              >
                {sortOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {dict.shop.sortLabel}: {o.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className={cn(
                  "pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 text-muted-foreground",
                  isRTL ? "left-3" : "right-3",
                )}
                aria-hidden
              />
            </div>
          </div>

          {/* Grid / empty / skeleton */}
          {loading ? (
            <div
              className="grid grid-cols-2 gap-4 xl:grid-cols-3"
              aria-busy="true"
              aria-label="loading"
            >
              {Array.from({ length: 6 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : pageItems.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-muted/50 px-6 py-16 text-center">
              <span className="flex size-16 items-center justify-center rounded-full bg-background text-muted-foreground shadow-soft">
                <SearchX className="size-7" aria-hidden />
              </span>
              <h2 className="text-lg font-extrabold">
                {emptyTitle ?? dict.shop.noResultsTitle}
              </h2>
              <p className="max-w-sm text-sm leading-6 text-muted-foreground">
                {emptyBody ?? dict.shop.noResultsBody}
              </p>
              <Button
                variant="outline"
                className="mt-2"
                onClick={() =>
                  updateFilters({
                    category: "all",
                    minPrice: bounds.min,
                    maxPrice: bounds.max,
                    minRating: 0,
                    inStockOnly: false,
                    preset: "all",
                  })
                }
              >
                {dict.shop.clearFilters}
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
                {pageItems.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>

              <p className="mt-6 text-center text-sm text-muted-foreground">
                {dict.shop.showing}{" "}
                <span className="font-num font-bold text-foreground">
                  {(safePage - 1) * PAGE_SIZE + 1}–
                  {Math.min(safePage * PAGE_SIZE, sorted.length)}
                </span>{" "}
                {dict.shop.of}{" "}
                <span className="font-num font-bold text-foreground">
                  {sorted.length}
                </span>
              </p>

              <Pagination page={safePage} totalPages={totalPages} onChange={setPage} />
            </>
          )}
        </div>
      </div>

      {/* Mobile filters drawer */}
      <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
        <SheetContent side={isRTL ? "right" : "left"} className="overflow-y-auto p-0">
          <SheetTitle className="sr-only">{dict.shop.filters}</SheetTitle>
          <SheetDescription className="sr-only">{dict.shop.filters}</SheetDescription>
          <div className="p-5">
            <h2 className="mb-5 flex items-center gap-2 text-base font-extrabold">
              <SlidersHorizontal className="size-4.5 text-primary" aria-hidden />
              {dict.shop.filters}
            </h2>
            <FilterSidebar
              filters={filters}
              onChange={updateFilters}
              showCategories={!hideCategories}
            />
            <Button
              className="mt-6 w-full"
              size="lg"
              onClick={() => setMobileFiltersOpen(false)}
            >
              {dict.shop.showResults} ({sorted.length})
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </section>
  )
}
