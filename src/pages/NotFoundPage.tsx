import { Link, useLocation } from "react-router-dom"
import { Compass, Home, Store } from "lucide-react"

import { Seo } from "@/components/seo/Seo"
import { unsplashSrcset } from "@/lib/images"
import { Button } from "@/components/ui/button"
import { useCatalog } from "@/context/CatalogContext"
import { useLanguage } from "@/context/LanguageContext"

/** Custom 404 with recovery actions and popular category shortcuts. */
export function NotFoundPage() {
  const { dict, locale } = useLanguage()
  const location = useLocation()
  const { categories, products } = useCatalog()
  const t = dict.notFound

  return (
    <section className="container-nexora py-16 sm:py-24">
      <Seo title="404" description={dict.seoMeta.notFound} path={location.pathname} noindex />
      <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
        <span className="flex size-20 items-center justify-center rounded-3xl bg-primary/10 text-primary dark:bg-primary/20">
          <Compass className="size-10" aria-hidden />
        </span>
        <p className="font-num mt-6 text-7xl font-black tracking-tight text-primary sm:text-8xl dark:text-foreground">
          404
        </p>
        <h1 className="mt-3 text-2xl font-black sm:text-3xl">{t.title}</h1>
        <p className="mt-3 max-w-md leading-8 text-muted-foreground">{t.body}</p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg" className="rounded-xl">
            <Link to="/">
              <Home aria-hidden />
              {t.goHome}
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="rounded-xl">
            <Link to="/shop">
              <Store aria-hidden />
              {t.goShop}
            </Link>
          </Button>
        </div>
      </div>

      <div className="mx-auto mt-16 max-w-3xl">
        <h2 className="mb-5 text-center text-sm font-extrabold uppercase tracking-wide text-muted-foreground">
          {t.popularTitle}
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {categories.map((c) => (
            <Link
              key={c.slug}
              to={`/category/${c.slug}`}
              className="group overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="block h-24 overflow-hidden sm:h-28">
                <img
                  src={c.image}
                  srcSet={unsplashSrcset(c.image, [400, 800])}
                  sizes="(max-width: 640px) 50vw, 300px"
                  width={600}
                  height={400}
                  alt={
                    locale === "ar"
                      ? `تصنيف ${c.name[locale]} — تسوّق أحدث المنتجات`
                      : `${c.name[locale]} category — shop the latest products`
                  }
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </span>
              <span className="block p-3 text-center">
                <span className="block text-sm font-extrabold">{c.name[locale]}</span>
                <span className="font-num mt-0.5 block text-xs text-muted-foreground">
                  {products.filter((p) => p.category === c.slug).length}{" "}
                  {dict.common.productsCount}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
