import { useEffect, useRef, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Link, useNavigate } from "react-router-dom"
import {
  BadgeCheck,
  Banknote,
  BellRing,
  Check,
  Heart,
  RotateCcw,
  ShoppingBag,
  Truck,
  Zap,
} from "lucide-react"
import { toast } from "sonner"

import { Breadcrumb } from "@/components/common/Breadcrumb"
import { DataErrorBanner } from "@/components/common/DataErrorBanner"
import { QuantitySelector } from "@/components/common/QuantitySelector"
import { RatingStars } from "@/components/common/RatingStars"
import { SectionHeader } from "@/components/common/SectionHeader"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ImageGallery } from "@/components/product/ImageGallery"
import { ProductCard } from "@/components/product/ProductCard"
import { useCart } from "@/context/CartContext"
import { useCatalog } from "@/context/CatalogContext"
import { useLanguage } from "@/context/LanguageContext"
import { useWishlist } from "@/context/WishlistContext"
import { Seo } from "@/components/seo/Seo"
import { trackViewItem } from "@/lib/analytics"
import { breadcrumbJsonLd, metaSnippet, productJsonLd } from "@/lib/seo"
import { makeCartItem } from "@/lib/cart"
import { discountPercent } from "@/lib/format"
import { localeCategoryName, relatedTo } from "@/lib/catalog"
import { fetchProductReviews } from "@/services/catalogService"
import { cn } from "@/lib/utils"
import { localized, type Product, type Review } from "@/types/product"

function stockState(product: Product, dict: ReturnType<typeof useLanguage>["dict"]) {
  if (product.stock <= 0)
    return { label: dict.product.outOfStock, cls: "bg-destructive", text: "text-destructive" }
  if (product.stock <= 5)
    return {
      label: `${dict.product.lowStock} — ${dict.product.onlyLeft} ${product.stock}`,
      cls: "bg-accent",
      text: "text-destructive",
    }
  return { label: dict.product.inStock, cls: "bg-success", text: "text-success" }
}

export function ProductPage({ slug }: { slug: string }) {
  const { dict, locale, egp } = useLanguage()
  const { addItem, openCart } = useCart()
  const { products, categories, loading, error, refetch, productBySlug, categoryBySlug } =
    useCatalog()
  const { has, toggle } = useWishlist()
  const navigate = useNavigate()

  const product = productBySlug(slug)

  const [size, setSize] = useState<string | undefined>(() =>
    product?.sizes ? product.sizes[Math.floor(product.sizes.length / 2)] : undefined,
  )
  const [colorId, setColorId] = useState<string | undefined>(() =>
    product?.colors?.[0]?.id,
  )
  const [quantity, setQuantity] = useState(1)
  const viewedSlug = useRef<string | null>(null)

  // Reviews via React Query (cached 60s per product).
  const reviewsQuery = useQuery({
    queryKey: ["reviews", product?.id],
    queryFn: () => fetchProductReviews(product as Product),
    enabled: Boolean(product),
    staleTime: 60_000,
  })
  const reviews: Review[] = reviewsQuery.data ?? []
  const reviewsLoading = Boolean(product) && reviewsQuery.isPending
  const reviewsError = reviewsQuery.isError

  // view_item analytics event (once per product view).
  useEffect(() => {
    if (!product || viewedSlug.current === product.slug) return
    viewedSlug.current = product.slug
    trackViewItem({
      item_id: product.id,
      item_name: localized(product.name, locale),
      price: product.price,
      quantity: 1,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.slug])

  // Reset variant/qty when navigating between products.
  useEffect(() => {
    setSize(product?.sizes ? product.sizes[Math.floor(product.sizes.length / 2)] : undefined)
    setColorId(product?.colors?.[0]?.id)
    setQuantity(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug])

  if (!product && loading) {
    return (
      <section className="container-nexora py-10" aria-busy="true">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          <Skeleton className="aspect-square rounded-2xl sm:aspect-[4/3] lg:aspect-square" />
          <div className="space-y-4">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-9 w-3/4" />
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </section>
    )
  }

  if (!product) {
    return (
      <section className="container-nexora flex flex-col items-center py-24 text-center">
        <Seo
          title={dict.notFound.title}
          description={dict.seoMeta.notFound}
          path={`/product/${slug}`}
          noindex
        />
        <h1 className="text-2xl font-black sm:text-3xl">{dict.notFound.title}</h1>
        <p className="mt-3 max-w-md text-muted-foreground">{dict.notFound.body}</p>
        <Button asChild size="lg" className="mt-8">
          <Link to="/shop">{dict.placeholder.browseShop}</Link>
        </Button>
      </section>
    )
  }

  const name = localized(product.name, locale)
  const category = categoryBySlug(product.category)
  const percent = discountPercent(product.price, product.compareAtPrice)
  const outOfStock = product.stock <= 0
  const stock = stockState(product, dict)
  const selectedColor = product.colors?.find((c) => c.id === colorId)
  const related = relatedTo(product, products, 4)
  const wishlisted = has(product.id)

  const handleAdd = (buyNow = false) => {
    if (outOfStock) return
    const item = makeCartItem(product, { size, colorId }, quantity)
    if (!addItem(item, quantity)) return
    if (buyNow) {
      navigate("/checkout")
    } else {
      toast.success(`${dict.cart.added}: ${name}`)
      openCart()
    }
  }

  const dateFmt = new Intl.DateTimeFormat(locale === "ar" ? "ar-EG-u-nu-latn" : "en-EG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })

  return (
    <>
      <section className="container-nexora py-6 sm:py-10">
        <Seo
          title={name}
          description={metaSnippet(localized(product.description, locale))}
          path={`/product/${product.slug}`}
          ogImage={product.image}
          ogType="product"
          jsonLd={[
            productJsonLd(
              product,
              locale,
              category?.name[locale] ??
                localeCategoryName(product.category, locale, categories),
            ),
            breadcrumbJsonLd([
              { name: dict.common.home, path: "/" },
              { name: dict.pages.shop, path: "/shop" },
              {
                name:
                  category?.name[locale] ??
                  localeCategoryName(product.category, locale, categories),
                path: `/category/${product.category}`,
              },
              { name, path: `/product/${product.slug}` },
            ]),
          ]}
        />
        <Breadcrumb
          items={[
            { label: dict.common.home, to: "/" },
            { label: dict.pages.shop, to: "/shop" },
            {
              label:
                category?.name[locale] ??
                localeCategoryName(product.category, locale, categories),
              to: `/category/${product.category}`,
            },
            { label: name },
          ]}
        />
        {error && <DataErrorBanner onRetry={refetch} message={error} />}

        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          {/* --------------------------------------------------------- Gallery */}
          <ImageGallery
            images={product.images?.length ? product.images : [product.image]}
            alt={name}
            isNew={product.isNew}
            discountBadge={
              percent > 0 ? `${dict.product.saleBadge} ${percent}٪` : undefined
            }
          />

          {/* ------------------------------------------------------------ Info */}
          <div>
            <p className="text-sm font-bold text-muted-foreground">
              {product.brand && <span className="text-primary">{product.brand}</span>}
              {product.brand && " · "}
              <Link
                to={`/category/${product.category}`}
                className="transition-colors hover:text-primary"
              >
                {localeCategoryName(product.category, locale, categories)}
              </Link>
            </p>

            <h1 className="mt-2 text-2xl font-black leading-snug tracking-tight sm:text-3xl">
              {name}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              <RatingStars rating={product.rating} showValue />
              <button
                type="button"
                onClick={() =>
                  document
                    .querySelector<HTMLElement>('[data-product-reviews-tab="true"]')
                    ?.scrollIntoView({ behavior: "smooth", block: "center" })
                }
                className="font-semibold text-muted-foreground underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
              >
                <span className="font-num">{product.reviewsCount}</span>{" "}
                {dict.common.reviewsCount}
              </button>
              <span aria-hidden="true" className="text-muted-foreground/50">
                ·
              </span>
              <span className="font-semibold text-muted-foreground">
                <span className="font-num">{product.sales.toLocaleString("en-EG")}</span>{" "}
                {dict.product.sold}
              </span>
            </div>

            {/* Price */}
            <div className="mt-5 flex flex-wrap items-baseline gap-3">
              <span className="font-num text-3xl font-black text-primary sm:text-4xl dark:text-foreground">
                {egp(product.price)}
              </span>
              {product.compareAtPrice != null && product.compareAtPrice > product.price && (
                <>
                  <span className="font-num text-lg text-muted-foreground line-through">
                    {egp(product.compareAtPrice)}
                  </span>
                  <Badge variant="accent">
                    {dict.product.saleBadge} {percent}٪
                  </Badge>
                </>
              )}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {dict.common.currencyNote}
            </p>

            {/* Stock */}
            <p className={cn("mt-4 flex items-center gap-2 text-sm font-extrabold", stock.text)}>
              <span className={cn("size-2.5 rounded-full", stock.cls)} aria-hidden="true" />
              {stock.label}
            </p>

            {/* Variants: size */}
            {product.sizes && product.sizes.length > 0 && (
              <fieldset className="mt-6">
                <legend className="text-sm font-extrabold">
                  {dict.productPage.size}
                  {size && (
                    <span className="ms-2 font-num font-bold text-primary">{size}</span>
                  )}
                </legend>
                <div className="mt-2.5 flex flex-wrap gap-2" role="radiogroup" aria-label={dict.productPage.size}>
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      role="radio"
                      aria-checked={size === s}
                      onClick={() => setSize(s)}
                      className={cn(
                        "font-num min-w-12 rounded-lg border px-3.5 py-2 text-sm font-bold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        size === s
                          ? "border-primary bg-primary text-primary-foreground shadow-soft"
                          : "border-border bg-background hover:border-primary hover:text-primary",
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            {/* Variants: colour */}
            {product.colors && product.colors.length > 0 && (
              <fieldset className="mt-5">
                <legend className="text-sm font-extrabold">
                  {dict.productPage.color}
                  {selectedColor && (
                    <span className="ms-2 font-bold text-primary">
                      {selectedColor.name[locale]}
                    </span>
                  )}
                </legend>
                <div className="mt-2.5 flex flex-wrap gap-2.5" role="radiogroup" aria-label={dict.productPage.color}>
                  {product.colors.map((c) => {
                    const active = colorId === c.id
                    return (
                      <button
                        key={c.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        aria-label={c.name[locale]}
                        title={c.name[locale]}
                        onClick={() => setColorId(c.id)}
                        className={cn(
                          "relative flex size-10 items-center justify-center rounded-full border-2 shadow-soft transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                          active ? "border-primary scale-110" : "border-border hover:scale-105",
                        )}
                        style={{ backgroundColor: c.value }}
                      >
                        {active && (
                          <Check
                            className="size-4 text-white drop-shadow-[0_1px_2px_rgb(0_0_0/60%)]"
                            strokeWidth={3.5}
                            aria-hidden
                          />
                        )}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
            )}

            {/* Qty + actions */}
            {outOfStock ? (
              <div className="mt-7">
                <p className="rounded-xl bg-destructive-soft px-4 py-3 text-sm font-bold text-destructive dark:text-red-300">
                  {dict.productPage.outOfStockBody}
                </p>
                <Button
                  variant="outline"
                  size="lg"
                  className="mt-3 w-full rounded-xl sm:w-auto"
                  onClick={() => toast.success(dict.productPage.notifySuccess)}
                >
                  <BellRing aria-hidden />
                  {dict.product.notifyMe}
                </Button>
              </div>
            ) : (
              <>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <div>
                    <span className="mb-1.5 block text-sm font-extrabold">
                      {dict.productPage.quantity}
                    </span>
                    <QuantitySelector
                      value={quantity}
                      onChange={setQuantity}
                      max={product.stock}
                      label={dict.productPage.quantity}
                      size="lg"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    aria-label={dict.productPage.addToWishlist}
                    aria-pressed={wishlisted}
                    onClick={() => toggle(product)}
                    className={cn(
                      "mt-6 size-12 rounded-xl p-0",
                      wishlisted && "border-destructive text-destructive",
                    )}
                  >
                    <Heart className={cn("size-5", wishlisted && "fill-current")} aria-hidden />
                  </Button>
                </div>

                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                  <Button
                    size="lg"
                    className="h-13 flex-1 rounded-xl text-base"
                    onClick={() => handleAdd(false)}
                  >
                    <ShoppingBag aria-hidden />
                    {dict.product.addToCart}
                  </Button>
                  <Button
                    size="lg"
                    variant="accent"
                    className="h-13 flex-1 rounded-xl text-base"
                    onClick={() => handleAdd(true)}
                  >
                    <Zap aria-hidden />
                    {dict.productPage.buyNow}
                  </Button>
                </div>
              </>
            )}

            <Separator className="my-6" />

            <ul className="flex flex-col gap-2.5 text-sm font-semibold text-muted-foreground">
              <li className="flex items-center gap-2.5">
                <Truck className="size-4.5 shrink-0 text-primary" aria-hidden />
                {dict.productPage.freeShippingNote}
              </li>
              <li className="flex items-center gap-2.5">
                <Banknote className="size-4.5 shrink-0 text-primary" aria-hidden />
                {dict.productPage.codNote}
              </li>
              <li className="flex items-center gap-2.5">
                <RotateCcw className="size-4.5 shrink-0 text-primary" aria-hidden />
                {dict.productPage.returnsNote}
              </li>
            </ul>
          </div>
        </div>

        {/* -------------------------------------------------------------- Tabs */}
        <Tabs defaultValue="description" className="mt-12 sm:mt-16">
          <TabsList aria-label={name} className="w-full justify-start overflow-x-auto sm:w-auto">
            <TabsTrigger value="description">{dict.productPage.descriptionTab}</TabsTrigger>
            <TabsTrigger value="specs">{dict.productPage.specsTab}</TabsTrigger>
            <TabsTrigger value="reviews" data-product-reviews-tab="true">
              {dict.productPage.reviewsTab}{" "}
              <span className="font-num ms-1 text-xs opacity-70">({product.reviewsCount})</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="description">
            <div className="max-w-3xl rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-7">
              <p className="text-base leading-8 text-foreground/90">
                {localized(product.description, locale)}
              </p>
              {product.benefits && product.benefits.length > 0 && (
                <ul className="mt-4 flex flex-col gap-2.5">
                  {product.benefits.map((benefit, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm font-semibold leading-6">
                      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
                        <Check className="size-3.5" strokeWidth={3} aria-hidden />
                      </span>
                      {localized(benefit, locale)}
                    </li>
                  ))}
                </ul>
              )}
              <Separator className="my-5" />
              <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
                <div>
                  <dt className="font-bold text-muted-foreground">{dict.productPage.brand}</dt>
                  <dd className="mt-0.5 font-extrabold">{product.brand ?? "—"}</dd>
                </div>
                <div>
                  <dt className="font-bold text-muted-foreground">{dict.productPage.category}</dt>
                  <dd className="mt-0.5 font-extrabold">
                    {localeCategoryName(product.category, locale, categories)}
                  </dd>
                </div>
                <div>
                  <dt className="font-bold text-muted-foreground">{dict.productPage.sku}</dt>
                  <dd className="font-num mt-0.5 font-extrabold uppercase">{product.id}</dd>
                </div>
              </dl>
            </div>
          </TabsContent>

          <TabsContent value="specs">
            <div className="max-w-3xl overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
              <table className="w-full text-sm">
                <tbody>
                  {(product.specs ?? []).map((spec, i) => (
                    <tr key={i} className={cn(i % 2 === 0 && "bg-muted/60")}>
                      <th
                        scope="row"
                        className="w-40 px-5 py-3.5 text-start font-extrabold text-muted-foreground sm:w-56"
                      >
                        {spec.label[locale]}
                      </th>
                      <td className="px-5 py-3.5 font-bold">{spec.value[locale]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>

          <TabsContent value="reviews">
            <span id="reviews" className="sr-only" />
            <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
              {/* Summary */}
              <div className="h-fit rounded-2xl border border-border bg-card p-6 text-center shadow-soft">
                <p className="font-num text-5xl font-black">{product.rating.toFixed(1)}</p>
                <div className="mt-2 flex justify-center">
                  <RatingStars rating={product.rating} />
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {dict.productPage.basedOn}{" "}
                  <span className="font-num font-bold text-foreground">
                    {product.reviewsCount}
                  </span>{" "}
                  {dict.common.reviewsCount}
                </p>
                <Separator className="my-5" />
                <Button variant="outline" className="w-full" onClick={() => toast.success(dict.productPage.writeReview)}>
                  {dict.productPage.writeReview}
                </Button>
              </div>

              {/* Review list */}
              {reviewsLoading ? (
                <div className="flex flex-col gap-4" aria-busy="true">
                  {Array.from({ length: 2 }).map((_, i) => (
                    <Skeleton key={i} className="h-36 rounded-2xl" />
                  ))}
                </div>
              ) : reviewsError ? (
                <div className="rounded-2xl border border-destructive/30 bg-destructive-soft p-5 text-center">
                  <p className="text-sm font-extrabold text-destructive dark:text-red-200">
                    {dict.catalogError.title}
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3 bg-background"
                    onClick={() => void reviewsQuery.refetch()}
                  >
                    {dict.catalogError.retry}
                  </Button>
                </div>
              ) : reviews.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-border bg-muted/50 p-6 text-center text-sm font-bold text-muted-foreground">
                  {dict.productPage.noReviews}
                </p>
              ) : (
              <ul className="flex flex-col gap-4">
                {reviews.map((review) => {
                  const initials = review.author[locale]
                    .split(" ")
                    .map((w) => w[0])
                    .slice(0, 2)
                    .join("")
                  return (
                    <li
                      key={review.id}
                      className="rounded-2xl border border-border bg-card p-5 shadow-soft"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span
                            aria-hidden="true"
                            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground"
                          >
                            {initials}
                          </span>
                          <div>
                            <p className="flex items-center gap-1.5 text-sm font-extrabold">
                              {review.author[locale]}
                              {review.verified && (
                                <BadgeCheck className="size-4 text-success" aria-label={dict.common.verifiedBuyer} />
                              )}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {dateFmt.format(new Date(review.date))}
                              {review.verified && ` · ${dict.common.verifiedBuyer}`}
                            </p>
                          </div>
                        </div>
                        <RatingStars rating={review.rating} className="size-3.5" />
                      </div>
                      <h3 className="mt-3 text-sm font-extrabold">{review.title[locale]}</h3>
                      <p className="mt-1 text-sm leading-7 text-muted-foreground">
                        {review.body[locale]}
                      </p>
                    </li>
                  )
                })}
              </ul>
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* --------------------------------------------------- Related products */}
        <div className="mt-14 sm:mt-20">
          <SectionHeader
            title={dict.productPage.relatedTitle}
            body={dict.productPage.relatedBody}
            viewAllTo={`/category/${product.category}`}
          />
          <div className="grid grid-cols-2 gap-3 pb-4 sm:gap-4 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ Sticky mobile buy bar */}
      {!outOfStock && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur-md lg:hidden">
          <div className="container-nexora flex min-w-0 items-center gap-2 py-3 sm:gap-3">
            <div className="min-w-0 max-w-[28%] shrink-0">
              <p className="font-num truncate text-base font-black leading-5 text-primary dark:text-foreground">
                {egp(product.price)}
              </p>
              {product.compareAtPrice != null && product.compareAtPrice > product.price && (
                <p className="font-num truncate text-xs text-muted-foreground line-through">
                  {egp(product.compareAtPrice)}
                </p>
              )}
            </div>
            <Button className="h-11 min-w-0 flex-1 rounded-xl px-2 text-sm" onClick={() => handleAdd(false)}>
              <ShoppingBag aria-hidden />
              <span className="truncate">{dict.product.addToCart}</span>
            </Button>
            <Button
              variant="accent"
              className="h-11 min-w-0 flex-1 rounded-xl px-2 text-sm"
              onClick={() => handleAdd(true)}
            >
              <Zap aria-hidden />
              <span className="truncate">{dict.productPage.buyNow}</span>
            </Button>
          </div>
        </div>
      )}
      {/* Spacer so the sticky bar never covers footer content at page end */}
      <div aria-hidden="true" className="h-20 lg:hidden" />
    </>
  )
}
