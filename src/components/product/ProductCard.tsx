import { Link } from "react-router-dom"
import { Heart, ShoppingBag } from "lucide-react"
import { toast } from "sonner"

import { RatingStars } from "@/components/common/RatingStars"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useCart } from "@/context/CartContext"
import { useCatalog } from "@/context/CatalogContext"
import { PRODUCT_CARD_SIZES, unsplashSrcset } from "@/lib/images"
import { useLanguage } from "@/context/LanguageContext"
import { useWishlist } from "@/context/WishlistContext"
import { makeCartItem } from "@/lib/cart"
import { discountPercent } from "@/lib/format"
import { localeCategoryName } from "@/lib/catalog"
import { cn } from "@/lib/utils"
import { localized, type Product } from "@/types/product"

/**
 * ProductCard — the canonical catalogue tile, reused in grids,
 * carousels and related-products rails.
 * Badges: جديد (new) / خصم % (sale) / نفدت الكمية (out of stock).
 */
export function ProductCard({ product }: { product: Product }) {
  const { dict, locale, egp } = useLanguage()
  const { addItem, openCart } = useCart()
  const { categories } = useCatalog()
  const { has, toggle } = useWishlist()
  const wishlisted = has(product.id)

  const name = localized(product.name, locale)
  const percent = discountPercent(product.price, product.compareAtPrice)
  const outOfStock = product.stock <= 0

  const handleAdd = () => {
    if (outOfStock) return
    const item = makeCartItem(
      product,
      { size: product.sizes?.[0], colorId: product.colors?.[0]?.id },
      1,
    )
    if (!addItem(item, 1)) return
    toast.success(`${dict.cart.added}: ${name}`)
    openCart()
  }

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift">
      {/* Image */}
      <Link
        to={`/product/${product.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-muted"
        aria-label={name}
      >
        <img
          src={product.image}
          srcSet={unsplashSrcset(product.image)}
          sizes={PRODUCT_CARD_SIZES}
          width={800}
          height={600}
          alt={name}
          loading="lazy"
          decoding="async"
          className={cn(
            "size-full object-cover transition-transform duration-300 group-hover:scale-105",
            outOfStock && "opacity-60 grayscale-[40%]",
          )}
        />
        <span className="absolute start-3 top-3 flex flex-col items-start gap-1.5 rtl:items-end">
          {product.isNew && !outOfStock && (
            <Badge variant="success" className="shadow-soft">
              {dict.product.newBadge}
            </Badge>
          )}
          {percent > 0 && (
            <Badge variant="accent" className="shadow-soft">
              {dict.product.saleBadge} {percent}٪
            </Badge>
          )}
          {outOfStock && (
            <Badge variant="destructive" className="shadow-soft">
              {dict.product.outOfStock}
            </Badge>
          )}
        </span>
      </Link>

      {/* Wishlist */}
      <button
        type="button"
        aria-label={dict.productPage.addToWishlist}
        aria-pressed={wishlisted}
        onClick={() => toggle(product)}
        className={cn(
          "absolute end-3 top-3 flex size-9 items-center justify-center rounded-full bg-background/90 shadow-soft backdrop-blur transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          wishlisted ? "text-destructive" : "text-muted-foreground hover:text-destructive",
        )}
      >
        <Heart className={cn("size-4.5", wishlisted && "fill-current")} aria-hidden />
      </button>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <p className="text-xs font-semibold text-muted-foreground">
          {product.brand ? `${product.brand} · ` : ""}
          {localeCategoryName(product.category, locale, categories)}
        </p>
        <Link
          to={`/product/${product.slug}`}
          className="line-clamp-2 min-h-10 text-sm font-bold leading-5 text-foreground transition-colors hover:text-primary"
        >
          {name}
        </Link>

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <RatingStars rating={product.rating} className="size-3.5" />
          <span className="font-num font-bold text-foreground">
            {product.rating.toFixed(1)}
          </span>
          <span>({product.reviewsCount})</span>
        </div>

        <div className="mt-auto flex items-baseline gap-2 pt-1">
          <span className="font-num text-lg font-extrabold text-primary dark:text-foreground">
            {egp(product.price)}
          </span>
          {product.compareAtPrice != null && product.compareAtPrice > product.price && (
            <span className="font-num text-sm text-muted-foreground line-through">
              {egp(product.compareAtPrice)}
            </span>
          )}
        </div>

        {product.stock > 0 && product.stock <= 5 && (
          <p className="text-xs font-bold text-destructive">
            {dict.product.onlyLeft}{" "}
            <span className="font-num">{product.stock}</span> {dict.product.units}
          </p>
        )}

        <Button className="mt-2 w-full" disabled={outOfStock} onClick={handleAdd}>
          <ShoppingBag aria-hidden />
          {outOfStock ? dict.product.outOfStock : dict.product.addToCart}
        </Button>
      </div>
    </article>
  )
}

/** Skeleton tile shown while catalogue data loads. */
export function ProductCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-soft"
    >
      <div className="aspect-[4/3] animate-pulse bg-muted" />
      <div className="flex flex-col gap-2.5 p-4">
        <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
        <div className="h-4 w-full animate-pulse rounded bg-muted" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
        <div className="mt-2 h-6 w-1/2 animate-pulse rounded bg-muted" />
        <div className="mt-2 h-10 w-full animate-pulse rounded-lg bg-muted" />
      </div>
    </div>
  )
}
