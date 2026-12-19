import { Checkbox } from "@/components/ui/checkbox"
import { Slider } from "@/components/ui/slider"
import { RatingStars } from "@/components/common/RatingStars"
import { useCatalog } from "@/context/CatalogContext"
import { useLanguage } from "@/context/LanguageContext"
import { priceBounds, type CatalogFilters } from "@/lib/catalog"
import { cn } from "@/lib/utils"

type FilterSidebarProps = {
  filters: CatalogFilters
  onChange: (filters: CatalogFilters) => void
  /** Show category section (hidden on search page where query drives results). */
  showCategories?: boolean
}

function GroupTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mb-3 text-sm font-extrabold uppercase tracking-wide text-foreground">
      {children}
    </h3>
  )
}

/**
 * Catalogue filters: category (radio list), dual price-range slider,
 * minimum rating, in-stock toggle. Controlled — parent owns the state.
 */
export function FilterSidebar({
  filters,
  onChange,
  showCategories = true,
}: FilterSidebarProps) {
  const { dict, locale, egp } = useLanguage()
  const { categories, products } = useCatalog()
  const { min: MIN_PRICE, max: MAX_PRICE } = priceBounds(products)

  const set = (patch: Partial<CatalogFilters>) => onChange({ ...filters, ...patch })

  const categoryRow = (slug: string, label: string, count?: number) => {
    const active = filters.category === slug
    return (
      <button
        key={slug}
        type="button"
        onClick={() => set({ category: slug as CatalogFilters["category"] })}
        aria-pressed={active}
        className={cn(
          "flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-bold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          active
            ? "bg-primary/10 text-primary dark:bg-primary/20 dark:text-foreground"
            : "text-muted-foreground hover:bg-muted hover:text-foreground",
        )}
      >
        <span>{label}</span>
        {count != null && (
          <span className="font-num rounded-full bg-secondary px-2 py-0.5 text-[11px] font-bold text-muted-foreground">
            {count}
          </span>
        )}
      </button>
    )
  }

  return (
    <div className="flex flex-col gap-7">
      {showCategories && (
        <section aria-label={dict.shop.categories}>
          <GroupTitle>{dict.shop.categories}</GroupTitle>
          <div className="flex flex-col gap-0.5">
            {categoryRow("all", dict.shop.allCategories)}
            {categories.map((c) =>
              categoryRow(
                c.slug,
                c.name[locale],
                products.filter((p) => p.category === c.slug).length,
              ),
            )}
          </div>
        </section>
      )}

      <section aria-label={dict.shop.priceRange}>
        <GroupTitle>{dict.shop.priceRange}</GroupTitle>
        <Slider
          value={[
            Math.min(Math.max(filters.minPrice, MIN_PRICE), MAX_PRICE),
            Math.min(Math.max(filters.maxPrice, MIN_PRICE), MAX_PRICE),
          ]}
          min={MIN_PRICE}
          max={MAX_PRICE}
          step={50}
          onValueChange={([min, max]) =>
            set({ minPrice: min ?? MIN_PRICE, maxPrice: max ?? MAX_PRICE })
          }
          aria-label={dict.shop.priceRange}
          className="px-1 py-2"
        />
        <div className="mt-2 flex items-center gap-2 text-sm">
          <span className="font-num flex-1 rounded-lg border border-border bg-muted/60 px-2.5 py-1.5 text-center font-bold">
            {egp(Math.min(filters.minPrice, MAX_PRICE))}
          </span>
          <span className="text-muted-foreground" aria-hidden>
            –
          </span>
          <span className="font-num flex-1 rounded-lg border border-border bg-muted/60 px-2.5 py-1.5 text-center font-bold">
            {egp(Math.min(filters.maxPrice, MAX_PRICE))}
          </span>
        </div>
      </section>

      <section aria-label={dict.shop.rating}>
        <GroupTitle>{dict.shop.rating}</GroupTitle>
        <div className="flex flex-col gap-1">
          {[
            { value: 0, label: dict.shop.ratingAny, stars: null },
            { value: 4, label: dict.shop.rating4, stars: 4 },
            { value: 4.5, label: dict.shop.rating45, stars: 4.5 },
          ].map((opt) => {
            const active = filters.minRating === opt.value
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => set({ minRating: opt.value })}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "bg-primary/10 text-primary dark:bg-primary/20 dark:text-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {opt.stars != null ? (
                  <RatingStars rating={opt.stars} className="size-3.5" />
                ) : (
                  <RatingStars rating={0} className="size-3.5" />
                )}
                {opt.label}
              </button>
            )
          })}
        </div>
      </section>

      <section aria-label={dict.shop.availability}>
        <GroupTitle>{dict.shop.availability}</GroupTitle>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-bold">
          <Checkbox
            id="filter-in-stock"
            checked={filters.inStockOnly}
            onCheckedChange={(v) => set({ inStockOnly: v === true })}
          />
          {dict.shop.inStockOnly}
        </label>
      </section>

      <button
        type="button"
        onClick={() =>
          onChange({
            category: "all",
            minPrice: MIN_PRICE,
            maxPrice: MAX_PRICE,
            minRating: 0,
            inStockOnly: false,
            preset: "all",
          })
        }
        className="text-sm font-extrabold text-primary underline-offset-4 transition-colors hover:text-primary-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
      >
        {dict.shop.clearFilters}
      </button>
    </div>
  )
}
