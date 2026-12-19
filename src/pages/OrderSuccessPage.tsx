import { useEffect, useRef } from "react"
import { Link, useParams, useSearchParams } from "react-router-dom"
import { CheckCircle2, CreditCard, Home, PackageCheck, ShoppingBag, XCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useCart } from "@/context/CartContext"
import { useLanguage } from "@/context/LanguageContext"
import { useAuth } from "@/context/AuthContext"
import { Seo } from "@/components/seo/Seo"
import { trackPurchase } from "@/lib/analytics"
import { governorateName } from "@/lib/shipping"
import {
  createPaymentRedirect,
  getLocalOrders,
  loadLastOrder,
  sendOrderConfirmation,
  type PlacedOrder,
} from "@/services/orderService"

function findOrder(orderNumber?: string | null): PlacedOrder | null {
  const last = loadLastOrder()
  if (last && (!orderNumber || last.orderNumber === orderNumber)) return last
  if (orderNumber) {
    return getLocalOrders().find((o) => o.orderNumber === orderNumber) ?? null
  }
  return last
}

function OrderSummaryCard({ order }: { order: PlacedOrder }) {
  const { dict, locale, egp } = useLanguage()
  return (
    <div className="mx-auto mt-8 w-full max-w-lg rounded-2xl border border-border bg-card p-5 text-start shadow-soft">
      <dl className="flex flex-col gap-2 text-sm">
        <div className="flex items-center justify-between">
          <dt className="font-semibold text-muted-foreground">
            {dict.thankyou.orderNumber}
          </dt>
          <dd className="font-num font-black text-primary dark:text-foreground">
            #{order.orderNumber}
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="font-semibold text-muted-foreground">{dict.cart.total}</dt>
          <dd className="font-num font-bold">{egp(order.total)}</dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="font-semibold text-muted-foreground">
            {dict.checkout.paymentSummary}
          </dt>
          <dd className="font-bold">
            {order.paymentMethod === "cod" ? dict.checkout.cod : dict.checkout.online}
          </dd>
        </div>
      </dl>
      <Separator className="my-4" />
      <ul className="flex flex-col gap-2.5">
        {order.items.map((item, i) => (
          <li key={i} className="flex items-center justify-between gap-3 text-sm">
            <span className="min-w-0 truncate font-bold">
              {item.name[locale] ?? item.name.en}
              <span className="font-num ms-1.5 text-muted-foreground">×{item.quantity}</span>
            </span>
            <span className="font-num shrink-0 font-bold">
              {egp(item.unitPrice * item.quantity)}
            </span>
          </li>
        ))}
      </ul>
      <Separator className="my-4" />
      <p className="text-sm leading-6 text-muted-foreground">
        <span className="font-extrabold text-foreground">
          {order.shippingAddress.fullName}
        </span>{" "}
        · {governorateName(order.shippingAddress.governorateSlug, locale)} —{" "}
        {order.shippingAddress.city}، {order.shippingAddress.addressLine}
      </p>
    </div>
  )
}

/** /order-success/:orderNumber — shown after COD placement. */
export function OrderSuccessPage() {
  const { dict } = useLanguage()
  const { orderNumber } = useParams()
  const { user } = useAuth()
  const order = findOrder(orderNumber)
  const purchaseTracked = useRef(false)

  // purchase analytics event (once per order view).
  useEffect(() => {
    if (!order || purchaseTracked.current) return
    purchaseTracked.current = true
    trackPurchase({
      id: order.id,
      orderNumber: order.orderNumber,
      total: order.total,
      items: order.items.map((i) => ({
        item_id: i.productId,
        item_name: i.name.en || i.name.ar,
        price: i.unitPrice,
        quantity: i.quantity,
      })),
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order?.id])

  return (
    <section className="container-nexora py-16 text-center sm:py-20">
      <Seo
        title={dict.thankyou.title}
        description={dict.seoMeta.orderSuccess}
        path={`/order-success/${orderNumber ?? ""}`}
        noindex
      />
      <div className="mx-auto flex max-w-xl flex-col items-center">
        <span className="flex size-20 items-center justify-center rounded-full bg-success-soft text-success">
          <PackageCheck className="size-10" aria-hidden />
        </span>
        <h1 className="mt-6 text-3xl font-black tracking-tight sm:text-4xl">
          {dict.thankyou.title}
        </h1>
        <p className="mt-3 leading-8 text-muted-foreground">{dict.thankyou.body}</p>
        <p className="mt-2 flex items-center gap-1.5 text-sm font-bold text-success">
          <CheckCircle2 className="size-4" aria-hidden />
          {dict.thankyou.emailNote}
        </p>
      </div>

      {order && <OrderSummaryCard order={order} />}

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button asChild size="lg" className="rounded-xl">
          <Link to="/shop">
            <ShoppingBag aria-hidden />
            {dict.cart.continueShopping}
          </Link>
        </Button>
        {user && (
          <Button asChild variant="outline" size="lg" className="rounded-xl">
            <Link to="/account/orders">{dict.thankyou.viewYourOrders}</Link>
          </Button>
        )}
      </div>
    </section>
  )
}

/** /checkout/result?payment=success|failed&order=NX-… — provider return. */
export function PaymentResultPage() {
  const { dict } = useLanguage()
  const [searchParams] = useSearchParams()
  const { clear } = useCart()
  const payment = searchParams.get("payment")
  const orderNumber = searchParams.get("order")
  const emailed = useRef(false)
  const order = findOrder(orderNumber)
  const success = payment === "success"

  // On success: send confirmation email once + ensure the cart is cleared.
  useEffect(() => {
    if (!success || !order || emailed.current) return
    emailed.current = true
    trackPurchase({
      id: order.id,
      orderNumber: order.orderNumber,
      total: order.total,
      items: order.items.map((i) => ({
        item_id: i.productId,
        item_name: i.name.en || i.name.ar,
        price: i.unitPrice,
        quantity: i.quantity,
      })),
    })
    clear()
    const flag = `nexora-emailed-${order.orderNumber}`
    if (!sessionStorage.getItem(flag)) {
      sessionStorage.setItem(flag, "1")
      void sendOrderConfirmation(order)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [success, order?.id])

  const onRetry = async () => {
    if (!order) return
    try {
      const url = await createPaymentRedirect(order)
      window.location.href = url
    } catch {
      /* stays on the failure view — nothing more we can do client-side */
    }
  }

  if (!success) {
    return (
      <section className="container-nexora py-16 text-center sm:py-20">
        <Seo title={dict.thankyou.failedTitle} description={dict.seoMeta.checkout} path="/checkout/result" noindex />
        <div className="mx-auto flex max-w-xl flex-col items-center">
          <span className="flex size-20 items-center justify-center rounded-full bg-destructive-soft text-destructive">
            <XCircle className="size-10" aria-hidden />
          </span>
          <h1 className="mt-6 text-3xl font-black tracking-tight sm:text-4xl">
            {dict.thankyou.failedTitle}
          </h1>
          <p className="mt-3 leading-8 text-muted-foreground">{dict.thankyou.failedBody}</p>
          {order && (
            <p className="font-num mt-2 text-sm font-bold text-muted-foreground">
              #{order.orderNumber}
            </p>
          )}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {order && (
              <Button size="lg" className="rounded-xl" onClick={() => void onRetry()}>
                <CreditCard aria-hidden />
                {dict.checkout.retryPayment}
              </Button>
            )}
            <Button asChild variant="outline" size="lg" className="rounded-xl">
              <Link to="/checkout">{dict.thankyou.backToCheckout}</Link>
            </Button>
            <Button asChild variant="ghost" size="lg" className="rounded-xl">
              <Link to="/">
                <Home aria-hidden />
                {dict.common.home}
              </Link>
            </Button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="container-nexora py-16 text-center sm:py-20">
      <Seo title={dict.thankyou.title} description={dict.seoMeta.orderSuccess} path="/checkout/result" noindex />
      <div className="mx-auto flex max-w-xl flex-col items-center">
        <span className="flex size-20 items-center justify-center rounded-full bg-success-soft text-success">
          <CheckCircle2 className="size-10" aria-hidden />
        </span>
        <h1 className="mt-6 text-3xl font-black tracking-tight sm:text-4xl">
          {dict.thankyou.title}
        </h1>
        <p className="mt-3 leading-8 text-muted-foreground">{dict.thankyou.body}</p>
        <p className="mt-2 flex items-center gap-1.5 text-sm font-bold text-success">
          <CheckCircle2 className="size-4" aria-hidden />
          {dict.thankyou.emailNote}
        </p>
      </div>

      {order && <OrderSummaryCard order={order} />}

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button asChild size="lg" className="rounded-xl">
          <Link to="/shop">
            <ShoppingBag aria-hidden />
            {dict.cart.continueShopping}
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg" className="rounded-xl">
          <Link to="/account/orders">{dict.thankyou.viewYourOrders}</Link>
        </Button>
      </div>
    </section>
  )
}
