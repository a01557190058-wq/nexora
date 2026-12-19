import { useNavigate } from "react-router-dom"
import { ShoppingBag, Trash2, Truck } from "lucide-react"

import { QuantitySelector } from "@/components/common/QuantitySelector"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { useCart } from "@/context/CartContext"
import { useLanguage } from "@/context/LanguageContext"
import { unsplashSrcset } from "@/lib/images"
import { FREE_SHIPPING_THRESHOLD } from "@/lib/cart"

/**
 * Cart drawer (Sheet). Slides from the "end" side:
 * left in RTL (Arabic), right in LTR (English).
 * Opens automatically when a product is added.
 */
export function CartDrawer() {
  const { dict, locale, isRTL, egp } = useLanguage()
  const {
    items,
    count,
    totals,
    appliedCode,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    syncing,
  } = useCart()
  const navigate = useNavigate()

  const go = (to: string) => {
    closeCart()
    navigate(to)
  }

  const freeProgress = Math.min(
    100,
    (totals.afterDiscount / FREE_SHIPPING_THRESHOLD) * 100,
  )

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && closeCart()}>
      <SheetContent side={isRTL ? "left" : "right"} className="gap-0 p-0">
        <SheetHeader className="border-b border-border">
          <SheetTitle>
            {dict.cart.title}
            {count > 0 && (
              <span className="ms-2 font-num text-sm font-bold text-muted-foreground">
                ({count})
              </span>
            )}
          </SheetTitle>
          <SheetDescription className="sr-only">{dict.cart.title}</SheetDescription>
        </SheetHeader>

        {syncing ? (
          <div className="flex flex-1 flex-col gap-4 p-5" aria-busy="true">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex gap-3">
                <Skeleton className="size-16 shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <ShoppingBag className="size-7" aria-hidden />
            </span>
            <p className="text-base font-extrabold">{dict.cart.emptyTitle}</p>
            <p className="max-w-60 text-sm leading-6 text-muted-foreground">
              {dict.cart.emptyBody}
            </p>
            <Button className="mt-2" onClick={() => go("/shop")}>
              {dict.cart.startShopping}
            </Button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-border overflow-y-auto px-4">
              {items.map((item) => {
                const variantText = [
                  item.size,
                  item.colorName?.[locale],
                ]
                  .filter(Boolean)
                  .join(" · ")
                return (
                  <li key={item.key} className="flex gap-3 py-4">
                    <div className="size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                      {item.image ? (
                        <img
                          src={item.image}
                          srcSet={unsplashSrcset(item.image, [128, 256])}
                          sizes="64px"
                          width={128}
                          height={128}
                          alt={item.name[locale]}
                          loading="lazy"
                          decoding="async"
                          className="size-full object-cover"
                        />
                      ) : (
                        <div className="flex size-full items-center justify-center text-muted-foreground">
                          <ShoppingBag className="size-5" aria-hidden />
                        </div>
                      )}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <p className="line-clamp-2 text-sm font-bold leading-5">
                        {item.name[locale]}
                      </p>
                      {variantText && (
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {variantText}
                        </p>
                      )}
                      <p className="font-num mt-0.5 text-sm font-extrabold text-primary dark:text-foreground">
                        {egp(item.price * item.quantity)}
                      </p>
                      <div className="mt-auto flex items-center justify-between pt-2">
                        <QuantitySelector
                          value={item.quantity}
                          onChange={(q) => updateQuantity(item.key, q)}
                          max={Math.max(1, item.stock)}
                          label={dict.productPage.quantity}
                          size="sm"
                        />
                        <button
                          type="button"
                          aria-label={dict.cart.remove}
                          className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive-soft hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          onClick={() => removeItem(item.key)}
                        >
                          <Trash2 className="size-4" aria-hidden />
                        </button>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>

            <SheetFooter className="border-t border-border">
              {/* Free-shipping progress */}
              <div className="mb-1">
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

              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-muted-foreground">
                  {dict.cart.subtotal}
                </span>
                <span className="font-num font-bold">{egp(totals.subtotal)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex items-center justify-between text-sm text-success">
                  <span className="font-semibold">
                    {dict.cart.discount}{" "}
                    <span className="font-num">({appliedCode})</span>
                  </span>
                  <span className="font-num font-bold">−{egp(totals.discount)}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-muted-foreground">
                  {dict.cart.shipping}
                </span>
                <span className="font-num font-bold">
                  {totals.shipping === 0 ? dict.cart.free : egp(totals.shipping)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-2 text-base">
                <span className="font-extrabold">{dict.cart.total}</span>
                <span className="font-num font-black text-primary dark:text-foreground">
                  {egp(totals.total)}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">{dict.cart.shippingNote}</p>
              <Button size="lg" className="w-full" onClick={() => go("/checkout")}>
                {dict.cart.checkout}
              </Button>
              <Button variant="outline" className="w-full" onClick={() => go("/cart")}>
                {dict.cart.viewFullCart}
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
