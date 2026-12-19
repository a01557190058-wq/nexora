import { useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { Flame, Search } from "lucide-react"

import { CatalogPage } from "@/components/catalog/CatalogPage"
import { SectionHeader } from "@/components/common/SectionHeader"
import { Input } from "@/components/ui/input"
import { useCatalog } from "@/context/CatalogContext"
import { Seo } from "@/components/seo/Seo"
import { useLanguage } from "@/context/LanguageContext"
import { POPULAR_SEARCHES } from "@/data/catalog"
import { bestSellersOf, searchProducts } from "@/lib/catalog"
import { ProductCarousel } from "@/components/product/ProductCarousel"

/**
 * /search?q=… — live search page. Typing updates the URL (and results)
 * instantly; header suggestions link here for the full result set.
 */
export function SearchPage() {
  const { dict, locale } = useLanguage()
  const { products, categories, loading } = useCatalog()
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get("q") ?? ""
  const [input, setInput] = useState(query)

  // Keep the box in sync when navigating from header suggestions.
  useEffect(() => {
    setInput(query)
  }, [query])

  const onType = (value: string) => {
    setInput(value)
    setSearchParams(value ? { q: value } : {}, { replace: true })
  }

  const noResults =
    !loading &&
    query.trim() !== "" &&
    searchProducts(products, categories, query).length === 0

  return (
    <>
      <Seo title={dict.searchPage.title} description={dict.seoMeta.search} path="/search" noindex />
      <div className="border-b border-border bg-muted/50 dark:bg-muted">
        <div className="container-nexora py-8 sm:py-10">
          <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
            {query
              ? `${dict.searchPage.resultsFor} “${query}”`
              : dict.searchPage.title}
          </h1>

          <div className="relative mt-5 max-w-xl">
            <label htmlFor="search-page-input" className="sr-only">
              {dict.a11y.search}
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="search-page-input"
              type="search"
              autoFocus
              value={input}
              onChange={(e) => onType(e.target.value)}
              placeholder={dict.search.placeholder}
              className="h-12 rounded-full bg-background ps-12 text-base shadow-soft"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1 text-xs font-extrabold text-muted-foreground">
              <Flame className="size-3.5 text-accent" aria-hidden />
              {dict.searchPage.popular}:
            </span>
            {POPULAR_SEARCHES.map((term) => (
              <button
                key={term.en}
                type="button"
                onClick={() => onType(term[locale])}
                className="rounded-full border border-border bg-background px-3 py-1 text-xs font-bold shadow-soft transition-colors duration-150 hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {term[locale]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <CatalogPage
        crumbs={[
          { label: dict.common.home, to: "/" },
          { label: dict.pages.shop, to: "/shop" },
          { label: dict.searchPage.title },
        ]}
        title={dict.searchPage.title}
        query={query}
        hideCategories
        emptyTitle={dict.searchPage.noResultsTitle}
        emptyBody={dict.searchPage.noResultsBody}
      />

      {noResults && (
        <section className="container-nexora pb-16">
          <SectionHeader
            title={dict.searchPage.tryBestSellers}
            viewAllTo="/shop?filter=best"
          />
          <ProductCarousel products={bestSellersOf(products, 8)} />
        </section>
      )}
    </>
  )
}
