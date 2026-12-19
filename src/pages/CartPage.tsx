import { useState, type FormEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import { BadgePercent, Lock, ShoppingBag, Trash2, Truck, X } from "lucide-react"
import { toast } from "sonner"

import { Breadcrumb } from "@/components/common/Breadcrumb"
import { QuantitySelector } from "@/components/common/QuantitySelector"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { useCart } from "@/context/CartContext"
import { Seo } from "@/components/seo/Seo"
import { unsplashSrcset } from "@/lib/images"
import { useLanguage } from "@/context/LanguageContext"
import { FREE_SHIPPING_THRESHOLD } from "@/lib/cart"

/** Full cart page: line items, stock-safe quantities, discount code,
 *  shipping estimate and totals. Guest (localStorage) or DB-synced. */
export function CartPage() {
  const { dict, locale, egp } = useLanguage()
  const { items, count, totals, appliedCode, applyDiscount, removeDiscount, updateQuantity, removeItem, clear, syncing } =
    useCart()
  const navigate = useNavigate()

  const [code, setCode] = useState("")
  const [confirmClear, setConfirmClear] = useState(false)

  const onApply = (e: FormEvent) => {
    e.preventDefault()
    if (applyDiscount(code)) setCode("")
  }

  const compareSavings = items.reduce(
    (sum, i) =>
      sum +
      (i.compareAtPrice && i.compareAtPrice > i.price
        ? (i.compareAtPrice - i.price) * i.quantity
        : 0),
    0,
  )
  const totalSavings = compareSavings + totals.discount
  const freeProgress = Math.min(
    100,
    (totals.afterDiscount / FREE_SHIPPING_THRESHOLD) * 100,
  )

  return (
    <section className="container-nexora py-6 sm:py-10">
      <Seo title={dict.cart.cartPageTitle} description={dict.seoMeta.cart} path="/cart" noindex />
      <Breadcrumb
        items={[
          { label: dict.common.home, to: "/" },
          { label: dict.cart.cartPageTitle },
        ]}
      />

      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
          {dict.cart.cartPageTitle}
          {count > 0 && (
            <span className="font-num ms-2 text-base font-bold text-muted-foreground">
              ({count})
            </span>
          )}
        </h1>
        {items.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className={confirmClear ? "text-destructive hover:bg-destructive-soft hover:text-destructive" : "text-muted-foreground"}
            onClick={() => {
              if (!confirmClear) {
                setConfirmClear(true)
                return
              }
              clear()
              setConfirmClear(false)
              toast.success(dict.cart.cleared)
            }}
          >
            <Trash2 aria-hidden />
            {confirmClear ? dict.cart.clearCart : dict.cart.clearCart}
          </Button>
        )}
      </div>

      {syncing ? (
        <div className="flex flex-col gap-4" aria-busy="true">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-border bg-muted/50 px-6 py-20 text-center">
          <span className="flex size-20 items-center justify-center rounded-full bg-background text-muted-foreground shadow-soft">
            <ShoppingBag className="size-9" aria-hidden />
          </span>
          <h2 className="text-xl font-black">{dict.cart.emptyTitle}</h2>
          <p className="max-w-sm text-sm leading-7 text-muted-foreground">
            {dict.cart.emptyBody}
          </p>
          <Button asChild size="lg" className="mt-3 rounded-xl">
            <Link to="/shop">{dict.cart.startShopping}</Link>
          </Button>
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_380px]">
          {/* --------------------------------------------------------- Items */}
          <ul className="flex flex-col gap-3">
            {items.map((item) => {
              const variantText = [item.size, item.colorName?.[locale]]
                .filter(Boolean)
                .join(" · ")
              return (
                <li
                  key={item.key}
                  className="flex gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft"
                >
                  <Link
                    to={`/product/${item.slug}`}
                    className="size-24 shrink-0 overflow-hidden rounded-xl bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:size-28"
                    aria-label={item.name[locale]}
                  >
                    {item.image && (
                      <img
                        src={item.image}
                        srcSet={unsplashSrcset(item.image, [224, 448])}
                        sizes="112px"
                        width={224}
                        height={224}
                        alt={item.name[locale]}
                        className="size-full object-cover"
                        loading="lazy"
                        decoding="async"
                      />
                    )}
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${item.slug}`}
                        className="line-clamp-2 text-sm font-extrabold leading-6 transition-colors hover:text-primary sm:text-base"
                      >
                        {item.name[locale]}
                      </Link>
                      <button
                        type="button"
                        aria-label={dict.cart.remove}
                        onClick={() => removeItem(item.key)}
                        className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive-soft hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </button>
                    </div>

                    {variantText && (
                      <p className="mt-0.5 text-xs font-semibold text-muted-foreground">
                        {variantText}
                      </p>
                    )}

                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="font-num text-sm font-extrabold text-primary dark:text-foreground">
                        {egp(item.price)}
                      </span>
                      {item.compareAtPrice != null && item.compareAtPrice > item.price && (
                        <span className="font-num text-xs text-muted-foreground line-through">
                          {egp(item.compareAtPrice)}
                        </span>
                      )}
                    </div>

                    {item.stock > 0 && item.stock <= 5 && (
                      <p className="mt-1 text-xs font-bold text-destructive">
                        {dict.product.onlyLeft}{" "}
                        <span className="font-num">{item.stock}</span> {dict.product.units}
                      </p>
                    )}

                    <div className="mt-auto flex items-center justify-between pt-3">
                      <QuantitySelector
                        value={item.quantity}
                        onChange={(q) => updateQuantity(item.key, q)}
                        max={Math.max(1, item.stock)}
                        label={dict.productPage.quantity}
                      />
                      <span className="font-num text-base font-black text-primary dark:text-foreground">
                        {egp(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              )
            })}

            <Link
              to="/shop"
              className="mt-1 inline-flex w-fit items-center gap-1.5 text-sm font-extrabold text-primary transition-colors hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
            >
              {dict.cart.continueShopping}
            </Link>
          </ul>

          {/* ------------------------------------------------------- Summary */}
          <aside className="rounded-2xl border border-border bg-card p-5 shadow-soft lg:sticky lg:top-36">
            {/* Free shipping progress */}
            <div className="mb-5 rounded-xl bg-muted/70 p-3.5 dark:bg-muted">
              <p className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                <Truck className="size-4 shrink-0 text-primary" aria-hidden />
                {totals.freeShippingUnlocked ? (
                  <span className="text-success">{dict.cart.freeShippingUnlocked}</span>
                ) : (
                  <span>
                    {dict.cart.addMoreForFreeShipping}{" "}
                    <span className="font-num font-extrabold text-foreground">
                      {egp(totals.amountToFreeShipping)}
                    </span>{" "}
                    {dict.cart.toFreeShipping}
                  </span>
                )}
              </p>
              <div
                className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary"
                role="progressbar"
                aria-valuenow={Math.round(freeProgress)}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full rounded-full bg-accent transition-all duration-300"
                  style={{ width: `${freeProgress}%` }}
                />
              </div>
            </div>

            {/* Discount code */}
            {appliedCode ? (
              <div className="mb-5 flex items-center justify-between rounded-xl border border-success/40 bg-success-soft px-3.5 py-2.5">
                <span className="flex items-center gap-2 text-sm font-extrabold text-success">
                  <BadgePercent className="size-4" aria-hidden />
                  <span className="font-num">{appliedCode}</span> −{totals.discountPercent}%
                </span>
                <button
                  type="button"
                  aria-label={dict.cart.removeCode}
                  onClick={removeDiscount}
                  className="flex size-7 items-center justify-center rounded-full text-success transition-colors hover:bg-success/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </div>
            ) : (
              <form onSubmit={onApply} className="mb-5">
                <label htmlFor="cart-discount-code" className="mb-2 block text-sm font-extrabold">
                  {dict.cart.discountCode}
                </label>
                <div className="flex gap-2">
                  <Input
                    id="cart-discount-code"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder={dict.cart.discountPlaceholder}
                    className="font-num h-11 flex-1 rounded-xl uppercase"
                    autoComplete="off"
                  />
                  <Button type="submit" variant="secondary" className="h-11 shrink-0 rounded-xl">
                    {dict.cart.apply}
                  </Button>
                </div>
              </form>
            )}

            <dl className="flex flex-col gap-2.5 text-sm">
              <div className="flex items-center justify-between">
                <dt className="font-semibold text-muted-foreground">{dict.cart.subtotal}</dt>
                <dd className="font-num font-bold">{egp(totals.subtotal)}</dd>
              </div>
              {totals.discount > 0 && (
                <div className="flex items-center justify-between text-success">
                  <dt className="font-semibold">
                    {dict.cart.discount}{" "}
                    <span className="font-num">({appliedCode})</span>
                  </dt>
                  <dd className="font-num font-bold">−{egp(totals.discount)}</dd>
                </div>
              )}
              <div className="flex items-center justify-between">
                <dt className="font-semibold text-muted-foreground">{dict.cart.shipping}</dt>
                <dd className="font-num font-bold">
                  {totals.shipping === 0 ? dict.cart.free : egp(totals.shipping)}
                </dd>
              </div>
              <Separator />
              <div className="flex items-center justify-between text-base">
                <dt className="font-extrabold">{dict.cart.total}</dt>
                <dd className="font-num text-xl font-black text-primary dark:text-foreground">
                  {egp(totals.total)}
                </dd>
              </div>
            </dl>

            {totalSavings > 0 && (
              <p className="mt-3 rounded-xl bg-success-soft px-3.5 py-2.5 text-center text-sm font-extrabold text-success">
                {dict.cart.youSave}{" "}
                <span className="font-num">{egp(totalSavings)}</span>
              </p>
            )}

            <Button
              size="lg"
              className="mt-5 h-12 w-full rounded-xl text-base"
              onClick={() => navigate("/checkout")}
            >
              <Lock aria-hidden />
              {dict.cart.checkout}
            </Button>
            <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">
              {dict.cart.shippingNote}
            </p>
          </aside>
        </div>
      )}
    </section>
  )
}
