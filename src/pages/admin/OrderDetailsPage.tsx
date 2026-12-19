import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import {
  ArrowLeft,
  ArrowRight,
  CreditCard,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Printer,
  Save,
  UserRound,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/context/AuthContext"
import { useLanguage } from "@/context/LanguageContext"
import { useStoreSettings } from "@/context/StoreSettingsContext"
import { governorateName } from "@/lib/shipping"
import { fetchAdminOrder, updateOrderStatus } from "@/services/adminService"
import { sendOrderStatusEmail, type PlacedOrder } from "@/services/orderService"
import { AdminErrorState, OrderStatusBadge } from "./shared"

const STATUSES = [
  "pending",
  "pending_payment",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
] as const

export function OrderDetailsPage() {
  const { id } = useParams()
  const { dict, locale, egp, isRTL } = useLanguage()
  const { isConfigured } = useAuth()
  const { settings } = useStoreSettings()
  const t = dict.admin.orders
  const BackIcon = isRTL ? ArrowRight : ArrowLeft

  const [order, setOrder] = useState<PlacedOrder | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [status, setStatus] = useState("")
  const [saving, setSaving] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      if (!id) return
      setLoading(true)
      setError(false)
      try {
        const found = await fetchAdminOrder(id)
        if (cancelled) return
        if (!found) {
          setError(true)
          return
        }
        setOrder(found)
        setStatus(found.status)
      } catch {
        if (!cancelled) setError(true)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [id, reloadKey])

  const onSaveStatus = async () => {
    if (!order || status === order.status) return
    setSaving(true)
    try {
      const updated = await updateOrderStatus(order.id, status)
      if (updated) setOrder(updated)
      toast.success(t.statusUpdated)
      if (isConfigured) {
        const label = (dict.admin.orderStatus as Record<string, string>)[status] ?? status
        const sent = await sendOrderStatusEmail(updated ?? order, label)
        toast(sent ? t.emailSent : t.emailFailed)
      }
    } catch {
      toast.error(dict.admin.loadError)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div aria-busy="true" className="flex flex-col gap-4">
        <Skeleton className="h-10 w-64 rounded-xl" />
        <Skeleton className="h-80 w-full rounded-2xl" />
      </div>
    )
  }

  if (error || !order) {
    return <AdminErrorState onRetry={() => setReloadKey((k) => k + 1)} />
  }

  const dateFmt = new Intl.DateTimeFormat(locale === "ar" ? "ar-EG-u-nu-latn" : "en-EG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })

  return (
    <>
      <div className="print:hidden">
        <Link
          to="/admin/orders"
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-primary hover:underline"
        >
          <BackIcon className="size-4" aria-hidden />
          {t.backToOrders}
        </Link>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h1 className="font-num text-2xl font-black tracking-tight">{order.orderNumber}</h1>
            <OrderStatusBadge status={order.status} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2">
              <label htmlFor="order-status" className="text-sm font-extrabold">
                {t.changeStatus}:
              </label>
              <select
                id="order-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="h-10 cursor-pointer rounded-lg border border-input bg-background px-3 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {(dict.admin.orderStatus as Record<string, string>)[s]}
                  </option>
                ))}
              </select>
            </div>
            <Button onClick={() => void onSaveStatus()} disabled={saving || status === order.status}>
              {saving ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />}
              {dict.admin.save}
            </Button>
            <Button variant="outline" onClick={() => window.print()}>
              <Printer aria-hidden />
              {t.printInvoice}
            </Button>
          </div>
        </div>

        <div className="grid items-start gap-4 lg:grid-cols-[1fr_360px]">
          <div className="flex flex-col gap-4">
            {/* Items */}
            <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
              <h2 className="text-base font-extrabold">{t.items}</h2>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[480px] text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs text-muted-foreground">
                      <th className="pb-2 text-start font-extrabold">{dict.admin.products.title}</th>
                      <th className="pb-2 text-start font-extrabold">{dict.productPage.quantity}</th>
                      <th className="pb-2 text-start font-extrabold">{dict.cart.subtotal}</th>
                      <th className="pb-2 text-end font-extrabold">{t.total}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {order.items.map((item, i) => (
                      <tr key={i}>
                        <td className="py-2.5 font-bold">
                          {item.name[locale] ?? item.name.en}
                          {item.variantKey && (
                            <span className="block text-xs font-semibold text-muted-foreground">
                              {item.variantKey.replaceAll("|", " · ").replace("size:", "").replace("color:", "")}
                            </span>
                          )}
                        </td>
                        <td className="font-num py-2.5">{item.quantity}</td>
                        <td className="font-num py-2.5">{egp(item.unitPrice)}</td>
                        <td className="font-num py-2.5 text-end font-extrabold">
                          {egp(item.unitPrice * item.quantity)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Address */}
            <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
              <h2 className="flex items-center gap-2 text-base font-extrabold">
                <MapPin className="size-4.5 text-primary" aria-hidden />
                {dict.checkout.shippingSummary}
              </h2>
              <p className="mt-3 text-sm font-extrabold">{order.shippingAddress.fullName}</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {governorateName(order.shippingAddress.governorateSlug, locale)} —{" "}
                {order.shippingAddress.city}، {order.shippingAddress.addressLine}
              </p>
              {order.shippingAddress.notes && (
                <p className="mt-1 text-sm text-muted-foreground">{order.shippingAddress.notes}</p>
              )}
            </section>
          </div>

          <div className="flex flex-col gap-4">
            {/* Customer */}
            <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
              <h2 className="flex items-center gap-2 text-base font-extrabold">
                <UserRound className="size-4.5 text-primary" aria-hidden />
                {t.customerInfo}
              </h2>
              <dl className="mt-3 flex flex-col gap-2.5 text-sm">
                <div>
                  <dt className="text-xs font-bold text-muted-foreground">{t.customer}</dt>
                  <dd className="font-extrabold">{order.shippingAddress.fullName}</dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1 text-xs font-bold text-muted-foreground">
                    <Phone className="size-3.5" aria-hidden /> {dict.admin.customers.phone}
                  </dt>
                  <dd className="font-num font-bold" dir="ltr">
                    {order.shippingAddress.phone}
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1 text-xs font-bold text-muted-foreground">
                    <Mail className="size-3.5" aria-hidden /> {dict.admin.customers.email}
                  </dt>
                  <dd className="font-num break-all font-bold" dir="ltr">
                    {order.email}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold text-muted-foreground">{t.date}</dt>
                  <dd className="font-bold">{dateFmt.format(new Date(order.createdAt))}</dd>
                </div>
              </dl>
            </section>

            {/* Payment */}
            <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
              <h2 className="flex items-center gap-2 text-base font-extrabold">
                <CreditCard className="size-4.5 text-primary" aria-hidden />
                {t.paymentInfo}
              </h2>
              <dl className="mt-3 flex flex-col gap-2 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="font-semibold text-muted-foreground">{t.paymentMethod}</dt>
                  <dd className="font-bold">
                    {order.paymentMethod === "cod" ? dict.checkout.cod : dict.checkout.online}
                  </dd>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <dt className="font-semibold text-muted-foreground">{t.subtotal}</dt>
                  <dd className="font-num font-bold">{egp(order.subtotal)}</dd>
                </div>
                {order.discount > 0 && (
                  <div className="flex items-center justify-between text-success">
                    <dt className="font-semibold">
                      {t.discount}{" "}
                      {order.discountCode && <span className="font-num">({order.discountCode})</span>}
                    </dt>
                    <dd className="font-num font-bold">−{egp(order.discount)}</dd>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <dt className="font-semibold text-muted-foreground">{t.shippingFee}</dt>
                  <dd className="font-num font-bold">
                    {order.shippingFee === 0 ? dict.cart.free : egp(order.shippingFee)}
                  </dd>
                </div>
                <Separator />
                <div className="flex items-center justify-between text-base">
                  <dt className="font-extrabold">{t.total}</dt>
                  <dd className="font-num font-black text-primary dark:text-foreground">
                    {egp(order.total)}
                  </dd>
                </div>
              </dl>
            </section>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------ Printable invoice */}
      <div className="hidden print:block" dir={isRTL ? "rtl" : "ltr"}>
        <div style={{ fontFamily: "Arial, sans-serif", padding: 24 }}>
          <h1 style={{ fontSize: 24, fontWeight: 800 }}>
            {settings.nameEn} — {t.invoice}
          </h1>
          <p style={{ marginTop: 8 }}>
            {dict.thankyou.orderNumber}: <strong>#{order.orderNumber}</strong>
          </p>
          <p>{dateFmt.format(new Date(order.createdAt))}</p>
          <p style={{ marginTop: 12 }}>
            <strong>{order.shippingAddress.fullName}</strong> ·{" "}
            <span dir="ltr">{order.shippingAddress.phone}</span> ·{" "}
            <span dir="ltr">{order.email}</span>
          </p>
          <p>
            {governorateName(order.shippingAddress.governorateSlug, locale)} —{" "}
            {order.shippingAddress.city}، {order.shippingAddress.addressLine}
          </p>
          <table style={{ width: "100%", marginTop: 20, borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={{ borderBottom: "1px solid #999", padding: 8, textAlign: "start" }}>{t.items}</th>
                <th style={{ borderBottom: "1px solid #999", padding: 8 }}>{dict.productPage.quantity}</th>
                <th style={{ borderBottom: "1px solid #999", padding: 8 }}>{t.subtotal}</th>
                <th style={{ borderBottom: "1px solid #999", padding: 8, textAlign: "end" }}>{t.total}</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, i) => (
                <tr key={i}>
                  <td style={{ borderBottom: "1px solid #ddd", padding: 8 }}>
                    {item.name[locale] ?? item.name.en}
                  </td>
                  <td style={{ borderBottom: "1px solid #ddd", padding: 8, textAlign: "center" }}>{item.quantity}</td>
                  <td style={{ borderBottom: "1px solid #ddd", padding: 8, textAlign: "center" }}>{egp(item.unitPrice)}</td>
                  <td style={{ borderBottom: "1px solid #ddd", padding: 8, textAlign: "end" }}>
                    {egp(item.unitPrice * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ marginTop: 16, textAlign: "end" }}>
            <p>{t.subtotal}: {egp(order.subtotal)}</p>
            {order.discount > 0 && <p>{t.discount}: −{egp(order.discount)}</p>}
            <p>{t.shippingFee}: {egp(order.shippingFee)}</p>
            <p style={{ fontWeight: 800, fontSize: 18 }}>
              {t.total}: {egp(order.total)}
            </p>
          </div>
          <p style={{ marginTop: 24 }}>{t.stayInTouch}</p>
        </div>
      </div>
    </>
  )
}
