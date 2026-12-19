import { useSearchParams } from "react-router-dom"

import { CatalogPage } from "@/components/catalog/CatalogPage"
import { Seo } from "@/components/seo/Seo"
import { useCatalog } from "@/context/CatalogContext"
import { useLanguage } from "@/context/LanguageContext"
import type { CatalogFilters } from "@/lib/catalog"
import { breadcrumbJsonLd, categoryJsonLd } from "@/lib/seo"

function presetFromParam(value: string | null): CatalogFilters["preset"] {
  return value === "new" || value === "best" || value === "offers" ? value : "all"
}

/** /shop — with optional ?filter=new|best|offers preset from nav links. */
export function ShopPage() {
  const { dict } = useLanguage()
  const [searchParams] = useSearchParams()
  const preset = presetFromParam(searchParams.get("filter"))

  return (
    <>
      <Seo
        title={dict.pages.shop}
        description={dict.seoMeta.shop}
        path="/shop"
        jsonLd={breadcrumbJsonLd([
          { name: dict.common.home, path: "/" },
          { name: dict.pages.shop, path: "/shop" },
        ])}
      />
      <CatalogPage
        crumbs={[
          { label: dict.common.home, to: "/" },
          { label: dict.pages.shop },
        ]}
        title={dict.pages.shop}
        initialPreset={preset}
      />
    </>
  )
}

/** /category/:slug — catalogue scoped to one category, pre-selected in filters. */
export function CategoryPage({ slug }: { slug: string }) {
  const { dict, locale } = useLanguage()
  const { categoryBySlug, productsByCategory } = useCatalog()
  const category = categoryBySlug(slug)
  const categoryName = category?.name[locale] ?? slug

  return (
    <>
      <Seo
        title={categoryName}
        description={
          category
            ? dict.seoMeta.category(categoryName)
            : dict.seoMeta.shop
        }
        path={`/category/${slug}`}
        ogImage={category?.image}
        jsonLd={[
          ...(category
            ? [categoryJsonLd(category, locale, productsByCategory(slug).length)]
            : []),
          breadcrumbJsonLd([
            { name: dict.common.home, path: "/" },
            { name: dict.pages.shop, path: "/shop" },
            { name: categoryName, path: `/category/${slug}` },
          ]),
        ]}
      />
      <CatalogPage
        crumbs={[
          { label: dict.common.home, to: "/" },
          { label: dict.pages.shop, to: "/shop" },
          { label: categoryName },
        ]}
        title={categoryName}
        subtitle={category?.description[locale]}
        initialCategory={slug}
      />
    </>
  )
}
