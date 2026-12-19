import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, ArrowRight, BadgePercent, Copy, Star } from "lucide-react"
import { toast } from "sonner"

import { DataErrorBanner } from "@/components/common/DataErrorBanner"
import { NewsletterCTA } from "@/components/common/NewsletterCTA"
import { RatingStars } from "@/components/common/RatingStars"
import { SectionHeader } from "@/components/common/SectionHeader"
import { TrustBadges } from "@/components/common/TrustBadges"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useCatalog } from "@/context/CatalogContext"
import { Seo } from "@/components/seo/Seo"
import { HERO_SIZES, unsplashSrcset } from "@/lib/images"
import { useLanguage } from "@/context/LanguageContext"
import { CUSTOMER_REVIEWS } from "@/data/reviews"
import { bestSellersOf, newArrivalsOf } from "@/lib/catalog"
import { localized } from "@/types/product"
import { ProductCarousel } from "@/components/product/ProductCarousel"
import { ProductCard, ProductCardSkeleton } from "@/components/product/ProductCard"

function useCountdown() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [])
  const target = new Date("2026-12-31T23:59:59").getTime()
  const diff = Math.max(0, target - now)
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor(diff / 3_600_000) % 24,
    minutes: Math.floor(diff / 60_000) % 60,
    seconds: Math.floor(diff / 1000) % 60,
  }
}

export function HomePage() {
  const { dict, locale, isRTL, egp } = useLanguage()
  const { products, categories, loading, error, refetch } = useCatalog()
  const t = dict.home
  const countdown = useCountdown()

  const featured =
    products.find((p) => p.slug === "pulse-smart-watch-ultra") ?? products[0]
  const Arrow = isRTL ? ArrowLeft : ArrowRight

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText("NEXORA10")
      toast.success(dict.common.copied)
    } catch {
      toast.success("NEXORA10")
    }
  }

  const timeUnits = [
    { value: countdown.days, ar: "يوم", en: "days" },
    { value: countdown.hours, ar: "ساعة", en: "hrs" },
    { value: countdown.minutes, ar: "دقيقة", en: "min" },
    { value: countdown.seconds, ar: "ثانية", en: "sec" },
  ]

  return (
    <>
      <Seo title={dict.seoMeta.home} description={dict.seoMeta.home} path="/" />
      {/* ------------------------------------------------------------ Hero */}
      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <div
          aria-hidden="true"
          className="absolute -start-24 -top-24 size-72 rounded-full bg-accent/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-32 end-1/4 size-80 rounded-full bg-white/10 blur-3xl"
        />
        <div className="container-nexora relative grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2 lg:py-20">
          <div>
            <Badge variant="accent" className="shadow-soft">
              <BadgePercent aria-hidden />
              {t.heroBadge}
            </Badge>
            <h1 className="mt-5 text-4xl font-black leading-[1.15] tracking-tight sm:text-5xl lg:text-[3.4rem]">
              {t.heroTitle}{" "}
              <span className="text-accent">{t.heroTitleAccent}</span>
            </h1>
            <p className="mt-4 max-w-lg text-base leading-8 text-primary-foreground/85 sm:text-lg">
              {t.heroBody}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" variant="accent" className="rounded-xl px-7">
                <Link to="/shop">
                  {t.shopNow}
                  <Arrow aria-hidden />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-xl border-white/40 bg-transparent px-7 text-primary-foreground hover:bg-white/10 hover:text-primary-foreground"
              >
                <Link to="/shop?filter=offers">{t.viewOffers}</Link>
              </Button>
            </div>

            <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
              <div>
                <dt className="sr-only">{t.statProducts}</dt>
                <dd className="font-num text-2xl font-extrabold">
                  +{Math.max(1, products.length) * 250}
                  <span className="ms-2 align-middle text-sm font-bold text-primary-foreground/70">
                    {t.statProducts}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="sr-only">{t.statCustomers}</dt>
                <dd className="font-num text-2xl font-extrabold">
                  +120K
                  <span className="ms-2 align-middle text-sm font-bold text-primary-foreground/70">
                    {t.statCustomers}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="sr-only">{t.statRating}</dt>
                <dd className="font-num flex items-center gap-1.5 text-2xl font-extrabold">
                  4.8
                  <Star className="size-5 fill-accent text-accent" aria-hidden />
                  <span className="align-middle text-sm font-bold text-primary-foreground/70">
                    {t.statRating}
                  </span>
                </dd>
              </div>
            </dl>
          </div>

          <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
            <div className="overflow-hidden rounded-3xl shadow-lift">
              <img
                src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1100&q=80"
                srcSet={unsplashSrcset(
                  "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1100&q=80",
                  [640, 900, 1200],
                )}
                sizes={HERO_SIZES}
                width={1100}
                height={825}
                alt={
                  locale === "ar"
                    ? "تشكيلة منتجات أصلية من أفضل الماركات في متجر NEXORA"
                    : "A curated range of authentic branded products at NEXORA"
                }
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            {/* Floating featured-product card */}
            {featured ? (
              <Link
                to={`/product/${featured.slug}`}
                className="absolute -bottom-5 start-4 flex items-center gap-3 rounded-2xl bg-background p-3 pe-4 text-foreground shadow-lift transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:start-8"
              >
                <img
                  src={featured.image}
                  srcSet={unsplashSrcset(featured.image, [112, 224])}
                  sizes="56px"
                  width={112}
                  height={112}
                  alt={localized(featured.name, locale)}
                  className="size-14 rounded-xl object-cover"
                  loading="lazy"
                  decoding="async"
                />
                <span>
                  <span className="block text-[11px] font-extrabold uppercase tracking-wide text-accent">
                    {t.featuredProduct}
                  </span>
                  <span className="line-clamp-1 max-w-44 text-sm font-extrabold">
                    {localized(featured.name, locale)}
                  </span>
                  <span className="font-num mt-0.5 block text-sm font-extrabold text-primary">
                    {egp(featured.price)}
                  </span>
                </span>
              </Link>
            ) : (
              <Skeleton className="absolute -bottom-5 start-4 h-[76px] w-64 rounded-2xl bg-background sm:start-8" />
            )}
          </div>
        </div>
        <div className="h-8" aria-hidden="true" />
      </section>

      {/* --------------------------------------------------- Trust badges */}
      <section className="container-nexora -mt-2 pt-8">
        {error && <DataErrorBanner onRetry={refetch} message={error} />}
        <TrustBadges />
      </section>

      {/* ------------------------------------------------------- Categories */}
      <section className="container-nexora py-14 sm:py-20">
        <SectionHeader title={t.categoriesTitle} body={t.categoriesBody} />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {loading &&
            Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-44 rounded-2xl sm:h-56" />
            ))}
          {categories.map((c) => (
            <Link
              key={c.slug}
              to={`/category/${c.slug}`}
              className="group relative overflow-hidden rounded-2xl shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <img
                src={c.image}
                srcSet={unsplashSrcset(c.image, [480, 800, 1200])}
                sizes="(max-width: 1024px) 50vw, 300px"
                width={800}
                height={600}
                alt={
                  locale === "ar"
                    ? `تصنيف ${c.name[locale]} — تسوّق أحدث المنتجات`
                    : `${c.name[locale]} category — shop the latest products`
                }
                loading="lazy"
                decoding="async"
                className="h-44 w-full object-cover transition-transform duration-300 group-hover:scale-105 sm:h-56"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"
              />
              <span className="absolute inset-x-0 bottom-0 p-4 text-white">
                <span className="block text-base font-extrabold sm:text-lg">
                  {c.name[locale]}
                </span>
                <span className="mt-0.5 block text-xs text-white/85">
                  {c.description[locale]}
                </span>
                <span className="font-num mt-1 block text-xs font-bold text-accent">
                  {products.filter((p) => p.category === c.slug).length}{" "}
                  {dict.common.productsCount}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------ Best sellers */}
      <section className="border-y border-border bg-muted/60 py-14 sm:py-20 dark:bg-muted">
        <div className="container-nexora">
          <SectionHeader title={t.bestTitle} body={t.bestBody} />
          {loading ? (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-busy="true">
              {Array.from({ length: 4 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <ProductCarousel products={bestSellersOf(products, 8)} />
          )}
        </div>
      </section>

      {/* -------------------------------------------------------- Offers CTA */}
      <section className="container-nexora py-14 sm:py-20">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary to-[#16307a] text-primary-foreground shadow-lift">
          <div
            aria-hidden="true"
            className="absolute -end-16 -top-16 size-64 rounded-full bg-accent/30 blur-3xl"
          />
          <div className="relative flex flex-col items-start gap-8 p-6 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <Badge variant="accent">
                <BadgePercent aria-hidden />
                -40%
              </Badge>
              <h2 className="mt-4 text-3xl font-black sm:text-4xl">{t.offersTitle}</h2>
              <p className="mt-3 text-base leading-8 text-primary-foreground/85">
                {t.offersBody}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <code className="font-num rounded-xl border border-dashed border-white/50 bg-white/10 px-4 py-2 text-base font-extrabold tracking-[0.2em]">
                  NEXORA10
                </code>
                <Button
                  variant="accent"
                  size="sm"
                  className="rounded-lg"
                  onClick={copyCode}
                >
                  <Copy aria-hidden />
                  {dict.common.copy}
                </Button>
              </div>
              <Button asChild size="lg" className="mt-6 rounded-xl bg-white text-primary hover:bg-white/90">
                <Link to="/shop?filter=offers">
                  {t.offersCta}
                  <Arrow aria-hidden />
                </Link>
              </Button>
            </div>

            <div className="flex gap-2.5" dir="ltr" aria-label="countdown">
              {timeUnits.map((u) => (
                <div
                  key={u.en}
                  className="flex w-16 flex-col items-center rounded-2xl bg-white/12 py-3 backdrop-blur sm:w-[4.5rem]"
                >
                  <span className="font-num text-2xl font-extrabold leading-none sm:text-3xl">
                    {String(u.value).padStart(2, "0")}
                  </span>
                  <span className="mt-1.5 text-[11px] font-bold uppercase tracking-wide text-primary-foreground/75">
                    {u[locale]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- New arrivals */}
      <section className="container-nexora pb-14 sm:pb-20">
        <SectionHeader
          title={t.newTitle}
          body={t.newBody}
          viewAllTo="/shop?filter=new"
        />
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {loading &&
            Array.from({ length: 4 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          {!loading &&
            newArrivalsOf(products, 4).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* ----------------------------------------------------------- Reviews */}
      <section className="border-y border-border bg-muted/60 py-14 sm:py-20 dark:bg-muted">
        <div className="container-nexora">
          <SectionHeader title={t.reviewsTitle} body={t.reviewsBody} />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {CUSTOMER_REVIEWS.map((r) => {
              const initials = r.author[locale]
                .split(" ")
                .map((w) => w[0])
                .slice(0, 2)
                .join("")
              return (
                <figure
                  key={r.id}
                  className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <RatingStars rating={r.rating} />
                  <blockquote className="mt-3 flex-1 text-sm leading-7 text-foreground/90">
                    “{r.body[locale]}”
                  </blockquote>
                  <figcaption className="mt-4 flex items-center gap-3 border-t border-border pt-4">
                    <span
                      aria-hidden="true"
                      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground"
                    >
                      {initials}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-extrabold">
                        {r.author[locale]}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {r.city[locale]} · {r.product[locale]}
                      </span>
                    </span>
                  </figcaption>
                </figure>
              )
            })}
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- Newsletter */}
      <section className="container-nexora py-14 sm:py-20">
        <NewsletterCTA />
      </section>
    </>
  )
}
