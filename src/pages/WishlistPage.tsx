import { Link } from "react-router-dom"
import { Heart, LogIn, UserPlus } from "lucide-react"

import { Breadcrumb } from "@/components/common/Breadcrumb"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/context/AuthContext"
import { useCatalog } from "@/context/CatalogContext"
import { Seo } from "@/components/seo/Seo"
import { useLanguage } from "@/context/LanguageContext"
import { useWishlist } from "@/context/WishlistContext"
import { ProductCard, ProductCardSkeleton } from "@/components/product/ProductCard"

/** Wishlist page. In live mode it requires an account (DB-backed);
 *  guest/local mode keeps saved ids in localStorage. */
export function WishlistPage() {
  const { dict } = useLanguage()
  const { ids, syncing } = useWishlist()
  const { products, loading } = useCatalog()
  const { user, isConfigured, loading: authLoading } = useAuth()

  const saved = ids
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))

  const needsLogin = isConfigured && !authLoading && !user

  return (
    <section className="container-nexora py-6 sm:py-10">
      <Seo title={dict.wishlist.title} description={dict.seoMeta.wishlist} path="/wishlist" noindex />
      <Breadcrumb
        items={[
          { label: dict.common.home, to: "/" },
          { label: dict.wishlist.title },
        ]}
      />

      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
          {dict.wishlist.title}
        </h1>
        {!needsLogin && ids.length > 0 && (
          <p className="text-sm font-semibold text-muted-foreground">
            <span className="font-num font-bold text-foreground">{ids.length}</span>{" "}
            {dict.wishlist.itemsCount}
          </p>
        )}
      </div>

      {needsLogin ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-border bg-muted/50 px-6 py-20 text-center">
          <span className="flex size-20 items-center justify-center rounded-full bg-background text-destructive shadow-soft">
            <Heart className="size-9" aria-hidden />
          </span>
          <h2 className="text-xl font-black">{dict.wishlist.loginRequired}</h2>
          <p className="max-w-sm text-sm leading-7 text-muted-foreground">
            {dict.wishlist.loginRequiredBody}
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="rounded-xl">
              <Link to="/login?next=/wishlist">
                <LogIn aria-hidden />
                {dict.wishlist.loginCta}
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="rounded-xl">
              <Link to="/register?next=/wishlist">
                <UserPlus aria-hidden />
                {dict.auth.registerLink}
              </Link>
            </Button>
          </div>
        </div>
      ) : loading || syncing ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" aria-busy="true">
          {Array.from({ length: 4 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : saved.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-border bg-muted/50 px-6 py-20 text-center">
          <span className="flex size-20 items-center justify-center rounded-full bg-background text-muted-foreground shadow-soft">
            <Heart className="size-9" aria-hidden />
          </span>
          <h2 className="text-xl font-black">{dict.wishlist.emptyTitle}</h2>
          <p className="max-w-sm text-sm leading-7 text-muted-foreground">
            {dict.wishlist.emptyBody}
          </p>
          <Button asChild size="lg" className="mt-3 rounded-xl">
            <Link to="/shop">{dict.wishlist.browseShop}</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {saved.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </section>
  )
}
