import { useEffect, useMemo, useRef, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  Pencil,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Wallet,
} from "lucide-react"
import { toast } from "sonner"

import { Breadcrumb } from "@/components/common/Breadcrumb"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/context/AuthContext"
import { useCart } from "@/context/CartContext"
import { useCatalog } from "@/context/CatalogContext"
import { Seo } from "@/components/seo/Seo"
import { unsplashSrcset } from "@/lib/images"
import { trackBeginCheckout } from "@/lib/analytics"
import { useLanguage } from "@/context/LanguageContext"
import { FREE_SHIPPING_THRESHOLD } from "@/lib/cart"
import {
  governorateName,
  isValidEgyptianPhone,
  normalizeEgyptianPhone,
  rateForGovernorate,
  type ShippingRate,
} from "@/lib/shipping"
import { cn } from "@/lib/utils"
import { fetchAddresses, fetchProfile } from "@/services/accountService"
import {
  createPaymentRedirect,
  fetchShippingRates,
  InsufficientStockError,
  PaymentNotConfiguredError,
  placeOrder,
  saveLastOrder,
  sendOrderConfirmation,
  type PlacedOrder,
  type ShippingAddressDraft,
} from "@/services/orderService"

type PaymentMethod = "cod" | "online"

const DRAFT_KEY = "nexora-checkout-draft"

type Draft = {
  shipping: ShippingAddressDraft
  paymentMethod: PaymentMethod
}

const EMPTY_SHIPPING: ShippingAddressDraft = {
  fullName: "",
  phone: "",
  email: "",
  governorateSlug: "",
  city: "",
  addressLine: "",
  notes: "",
}

function loadDraft(): Draft {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    if (!raw) return { shipping: EMPTY_SHIPPING, paymentMethod: "cod" }
    const parsed = JSON.parse(raw) as Partial<Draft>
    return {
      shipping: { ...EMPTY_SHIPPING, ...(parsed.shipping ?? {}) },
      paymentMethod: parsed.paymentMethod === "online" ? "online" : "cod",
    }
  } catch {
    return { shipping: EMPTY_SHIPPING, paymentMethod: "cod" }
  }
}

export function CheckoutPage() {
  const { dict, locale, egp, isRTL } = useLanguage()
  const { items, count, totals, appliedCode, clear } = useCart()
  const { user } = useAuth()
  const { refetch } = useCatalog()
  const navigate = useNavigate()
  const t = dict.checkout

  const initial = useMemo(loadDraft, [])
  const [step, setStep] = useState(1)
  const [shipping, setShipping] = useState<ShippingAddressDraft>(initial.shipping)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(initial.paymentMethod)
  const [errors, setErrors] = useState<Partial<Record<keyof ShippingAddressDraft, string>>>({})
  const [rates, setRates] = useState<ShippingRate[]>([])
  const [ratesLoading, setRatesLoading] = useState(true)
  const [placing, setPlacing] = useState(false)
  const [errorKind, setErrorKind] = useState<"payment" | "stock" | "order" | null>(null)
  const [placedOrder, setPlacedOrder] = useState<PlacedOrder | null>(null)
  const prefilled = useRef(false)

  const rate = rateForGovernorate(shipping.governorateSlug, rates)
  const shippingFee =
    totals.afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : (rate?.fee ?? 40)
  const grandTotal = totals.afterDiscount + shippingFee

  // begin_checkout analytics event (once per checkout mount with items).
  const checkoutTracked = useRef(false)
  useEffect(() => {
    if (checkoutTracked.current || items.length === 0) return
    checkoutTracked.current = true
    trackBeginCheckout(
      items.map((i) => ({
        item_id: i.productId,
        item_name: i.name.en || i.name.ar,
        price: i.price,
        quantity: i.quantity,
      })),
      grandTotal,
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* Persist draft so a refresh / payment redirect doesn't lose it. */
  useEffect(() => {
    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({ shipping, paymentMethod } satisfies Draft),
      )
    } catch {
      /* storage unavailable */
    }
  }, [shipping, paymentMethod])

  useEffect(() => {
    let cancelled = false
    fetchShippingRates()
      .then((r) => {
        if (!cancelled) setRates(r)
      })
      .finally(() => {
        if (!cancelled) setRatesLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  /* Prefill from the signed-in user's profile / saved addresses. */
  useEffect(() => {
    if (!user || prefilled.current) return
    prefilled.current = true
    Promise.all([
      fetchProfile(user.id, (user.user_metadata?.full_name as string) ?? ""),
      fetchAddresses(user.id),
    ])
      .then(([profile, addresses]) => {
        const saved = addresses.find((a) => a.isDefault) ?? addresses[0]
        setShipping((prev) => ({
          fullName: saved?.fullName || profile.fullName || prev.fullName,
          phone: saved?.phone || profile.phone || prev.phone,
          email: prev.email || user.email || "",
          governorateSlug: saved?.governorateSlug || prev.governorateSlug,
          city: saved?.city || prev.city,
          addressLine: saved?.addressLine || prev.addressLine,
          notes: saved?.notes ?? prev.notes,
        }))
      })
      .catch(() => {
        /* prefill is best-effort */
      })
  }, [user])

  const setField = (key: keyof ShippingAddressDraft) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    setShipping((prev) => ({ ...prev, [key]: e.target.value }))
    setErrors((prev) => ({ ...prev, [key]: "" }))
  }

  const validateShipping = (): boolean => {
    const next: typeof errors = {}
    if (shipping.fullName.trim().length < 3) next.fullName = dict.contact.required
    if (!isValidEgyptianPhone(shipping.phone)) next.phone = t.phoneInvalid
    if (!shipping.governorateSlug) next.governorateSlug = dict.contact.required
    if (!shipping.city.trim()) next.city = dict.contact.required
    if (shipping.addressLine.trim().length < 8) next.addressLine = dict.contact.required
    if (shipping.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(shipping.email.trim())) {
      next.email = dict.contact.invalidEmail
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const goNext = () => {
    if (step === 1 && validateShipping()) setStep(2)
    else if (step === 2) setStep(3)
  }
  const goBack = () => setStep((s) => Math.max(1, s - 1))

  const handleConfirm = async (methodOverride?: PaymentMethod) => {
    const method = methodOverride ?? paymentMethod
    if (method !== paymentMethod) setPaymentMethod(method)
    setErrorKind(null)
    setPlacing(true)

    const address: ShippingAddressDraft = {
      ...shipping,
      phone: normalizeEgyptianPhone(shipping.phone),
      email: shipping.email.trim() || user?.email || "",
    }

    try {
      // Retry case: order already created (online) — only retry payment.
      if (method === "online" && placedOrder) {
        const url = await createPaymentRedirect(placedOrder)
        window.location.href = url
        return
      }

      if (method === "online" && !user && !address.email) {
        // Online payments need a receipt email; ask for it on step 1.
        setPlacing(false)
        setStep(1)
        setErrors({ email: dict.contact.required })
        return
      }

      const order = await placeOrder({
        items,
        userId: user?.id ?? null,
        email: address.email,
        shippingAddress: address,
        subtotal: totals.subtotal,
        discount: totals.discount,
        discountCode: appliedCode,
        shippingFee,
        total: grandTotal,
        paymentMethod: method,
      })
      setPlacedOrder(order)
      saveLastOrder(order)

      if (method === "online") {
        const url = await createPaymentRedirect(order)
        clear()
        refetch()
        window.location.href = url
        return
      }

      // Cash on delivery: confirm by email, clear cart, done.
      void sendOrderConfirmation(order)
      clear()
      refetch()
      try {
        localStorage.removeItem(DRAFT_KEY)
      } catch {
        /* storage unavailable */
      }
      navigate(`/order-success/${order.orderNumber}`, { replace: true })
    } catch (err) {
      console.error("[NEXORA] Checkout failed:", err)
      if (err instanceof InsufficientStockError) {
        setErrorKind("stock")
        toast.error(t.stockError)
      } else if (err instanceof PaymentNotConfiguredError) {
        setErrorKind("payment")
      } else {
        setErrorKind("order")
      }
    } finally {
      setPlacing(false)
    }
  }

  const steps = [
    { n: 1, label: t.stepShipping, icon: Truck },
    { n: 2, label: t.stepPayment, icon: CreditCard },
    { n: 3, label: t.stepReview, icon: Lock },
  ]

  const inputCls = "mt-2 h-11 rounded-xl"
  const fieldError = (key: keyof ShippingAddressDraft) =>
    errors[key] ? (
      <p role="alert" className="mt-1.5 text-xs font-bold text-destructive">
        {errors[key]}
      </p>
    ) : null

  if (items.length === 0 && !placedOrder) {
    return (
      <section className="container-nexora py-16">
        <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-3xl border border-dashed border-border bg-muted/50 px-6 py-16 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-background text-muted-foreground shadow-soft">
            <ShoppingBag className="size-7" aria-hidden />
          </span>
          <h1 className="text-lg font-extrabold">{dict.cart.emptyTitle}</h1>
          <p className="text-sm leading-6 text-muted-foreground">{dict.cart.emptyBody}</p>
          <Button asChild size="lg" className="mt-2 rounded-xl">
            <Link to="/shop">{dict.cart.startShopping}</Link>
          </Button>
        </div>
      </section>
    )
  }

  const NextIcon = isRTL ? ArrowLeft : ArrowRight
  const BackIcon = isRTL ? ArrowRight : ArrowLeft

  return (
    <section className="container-nexora py-6 sm:py-10">
      <Seo title={dict.pages.checkout} description={dict.seoMeta.checkout} path="/checkout" noindex />
      <Breadcrumb
        items={[
          { label: dict.common.home, to: "/" },
          { label: dict.cart.cartPageTitle, to: "/cart" },
          { label: dict.pages.checkout },
        ]}
      />

      <h1 className="mb-6 text-2xl font-black tracking-tight sm:text-3xl">
        {dict.pages.checkout}
      </h1>

      {/* Stepper */}
      <ol className="mb-8 flex items-center gap-2 sm:gap-3" aria-label={t.stepReview}>
        {steps.map(({ n, label, icon: Icon }, i) => {
          const state = step === n ? "current" : step > n ? "done" : "todo"
          return (
            <li key={n} className="flex flex-1 items-center gap-2 sm:gap-3">
              <button
                type="button"
                disabled={state === "todo"}
                onClick={() => state === "done" && setStep(n)}
                aria-current={state === "current" ? "step" : undefined}
                className={cn(
                  "flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-extrabold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-4 sm:text-sm",
                  state === "current" && "bg-primary text-primary-foreground shadow-soft",
                  state === "done" && "bg-success-soft text-success hover:bg-success-soft/70",
                  state === "todo" && "bg-muted text-muted-foreground",
                )}
              >
                {state === "done" ? (
                  <Check className="size-4" aria-hidden />
                ) : (
                  <Icon className="size-4" aria-hidden />
                )}
                <span className="hidden sm:inline">{label}</span>
                <span className="sm:hidden">
                  {t.stepOf} {n}
                </span>
              </button>
              {i < steps.length - 1 && (
                <span aria-hidden="true" className="h-px flex-1 bg-border" />
              )}
            </li>
          )
        })}
      </ol>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_380px]">
        <div>
          {/* ------------------------------------------------ BODIES */}
          {step === 1 && (
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault()
                goNext()
              }}
              className="rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-7"
            >
              <h2 className="flex items-center gap-2 text-lg font-extrabold">
                <MapPin className="size-5 text-primary" aria-hidden />
                {t.shippingTitle}
              </h2>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="co-name">{t.fullName}</Label>
                  <Input
                    id="co-name"
                    value={shipping.fullName}
                    onChange={setField("fullName")}
                    placeholder={dict.contact.namePlaceholder}
                    className={inputCls}
                    autoComplete="name"
                    aria-invalid={!!errors.fullName}
                  />
                  {fieldError("fullName")}
                </div>
                <div>
                  <Label htmlFor="co-phone">{t.phone}</Label>
                  <Input
                    id="co-phone"
                    type="tel"
                    inputMode="tel"
                    dir="ltr"
                    value={shipping.phone}
                    onChange={setField("phone")}
                    placeholder={t.phonePlaceholder}
                    className={cn(inputCls, "text-start")}
                    autoComplete="tel"
                    aria-invalid={!!errors.phone}
                  />
                  {fieldError("phone")}
                </div>
                <div>
                  <Label htmlFor="co-email">{t.email}</Label>
                  <Input
                    id="co-email"
                    type="email"
                    dir="ltr"
                    value={shipping.email}
                    onChange={setField("email")}
                    placeholder={t.emailPlaceholder}
                    className={inputCls}
                    autoComplete="email"
                    aria-invalid={!!errors.email}
                  />
                  <p className="mt-1.5 text-xs text-muted-foreground">{t.emailHint}</p>
                  {fieldError("email")}
                </div>
                <div>
                  <Label htmlFor="co-governorate">{t.governorate}</Label>
                  <select
                    id="co-governorate"
                    value={shipping.governorateSlug}
                    onChange={setField("governorateSlug")}
                    disabled={ratesLoading}
                    className="mt-2 h-11 w-full cursor-pointer rounded-xl border border-input bg-background px-3.5 text-sm font-bold shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                    aria-invalid={!!errors.governorateSlug}
                  >
                    <option value="">{ratesLoading ? "…" : t.selectGovernorate}</option>
                    {rates.map((r) => (
                      <option key={r.slug} value={r.slug}>
                        {r.name[locale]} — {egp(r.fee)}
                      </option>
                    ))}
                  </select>
                  {fieldError("governorateSlug")}
                  {rate && totals.afterDiscount < FREE_SHIPPING_THRESHOLD && (
                    <p className="mt-1.5 flex items-center gap-1 text-xs font-bold text-muted-foreground">
                      <Truck className="size-3.5" aria-hidden />
                      {t.shippingFeeNote} ({egp(FREE_SHIPPING_THRESHOLD)})
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="co-city">{t.city}</Label>
                  <Input
                    id="co-city"
                    value={shipping.city}
                    onChange={setField("city")}
                    placeholder={t.cityPlaceholder}
                    className={inputCls}
                    aria-invalid={!!errors.city}
                  />
                  {fieldError("city")}
                </div>
                <div className="sm:col-span-1">
                  <Label htmlFor="co-notes">{t.notes}</Label>
                  <Input
                    id="co-notes"
                    value={shipping.notes ?? ""}
                    onChange={setField("notes")}
                    placeholder={t.notesPlaceholder}
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="co-address">{t.addressLine}</Label>
                  <Textarea
                    id="co-address"
                    value={shipping.addressLine}
                    onChange={setField("addressLine")}
                    placeholder={t.addressPlaceholder}
                    rows={2}
                    className="mt-2 rounded-xl"
                    aria-invalid={!!errors.addressLine}
                  />
                  {fieldError("addressLine")}
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <Button type="submit" size="lg" className="rounded-xl" disabled={ratesLoading}>
                  {t.next}
                  <NextIcon aria-hidden />
                </Button>
              </div>
            </form>
          )}

          {step === 2 && (
            <div className="rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-7">
              <h2 className="flex items-center gap-2 text-lg font-extrabold">
                <CreditCard className="size-5 text-primary" aria-hidden />
                {t.paymentTitle}
              </h2>

              <div className="mt-5 flex flex-col gap-3" role="radiogroup" aria-label={t.paymentTitle}>
                {(
                  [
                    {
                      value: "cod" as const,
                      icon: Banknote,
                      title: t.cod,
                      desc: t.codDesc,
                    },
                    {
                      value: "online" as const,
                      icon: Wallet,
                      title: t.online,
                      desc: t.onlineDesc,
                    },
                  ]
                ).map(({ value, icon: Icon, title, desc }) => {
                  const active = paymentMethod === value
                  return (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        setPaymentMethod(value)
                        setErrorKind(null)
                      }}
                      className={cn(
                        "flex items-start gap-3.5 rounded-2xl border-2 p-4 text-start transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        active
                          ? "border-primary bg-primary/5 shadow-soft dark:bg-primary/10"
                          : "border-border hover:border-primary/50",
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-11 shrink-0 items-center justify-center rounded-xl",
                          active
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground",
                        )}
                      >
                        <Icon className="size-5.5" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-base font-extrabold">{title}</span>
                        <span className="mt-0.5 block text-sm leading-6 text-muted-foreground">
                          {desc}
                        </span>
                        {value === "online" && (
                          <span className="mt-2 flex flex-wrap gap-1.5" aria-hidden="true">
                            {["VISA", "Mastercard", "Fawry", "Vodafone Cash"].map((b) => (
                              <span
                                key={b}
                                className="font-num rounded-md border border-border bg-background px-2 py-0.5 text-[10px] font-extrabold text-muted-foreground"
                              >
                                {b}
                              </span>
                            ))}
                          </span>
                        )}
                      </span>
                      <span
                        className={cn(
                          "mt-1 flex size-5 shrink-0 items-center justify-center rounded-full border-2",
                          active ? "border-primary bg-primary text-primary-foreground" : "border-border",
                        )}
                        aria-hidden="true"
                      >
                        {active && <Check className="size-3" strokeWidth={3.5} />}
                      </span>
                    </button>
                  )
                })}
              </div>

              <p className="mt-4 flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                <ShieldCheck className="size-4 text-success" aria-hidden />
                {t.secureNote}
              </p>

              <div className="mt-6 flex items-center justify-between">
                <Button variant="ghost" size="lg" className="rounded-xl" onClick={goBack}>
                  <BackIcon aria-hidden />
                  {t.back}
                </Button>
                <Button size="lg" className="rounded-xl" onClick={goNext}>
                  {t.next}
                  <NextIcon aria-hidden />
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="flex flex-col gap-4">
              {/* Shipping summary */}
              <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-base font-extrabold">
                    <MapPin className="size-4.5 text-primary" aria-hidden />
                    {t.shippingSummary}
                  </h2>
                  <Button variant="ghost" size="sm" onClick={() => setStep(1)}>
                    <Pencil aria-hidden />
                    {t.edit}
                  </Button>
                </div>
                <p className="mt-2.5 text-sm font-extrabold">{shipping.fullName}</p>
                <p className="mt-0.5 text-sm leading-6 text-muted-foreground">
                  {governorateName(shipping.governorateSlug, locale, rates)} — {shipping.city}،{" "}
                  {shipping.addressLine}
                </p>
                <p className="font-num mt-1 text-sm font-bold text-muted-foreground" dir="ltr">
                  {normalizeEgyptianPhone(shipping.phone)}
                </p>
              </section>

              {/* Payment summary */}
              <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-base font-extrabold">
                    <CreditCard className="size-4.5 text-primary" aria-hidden />
                    {t.paymentSummary}
                  </h2>
                  <Button variant="ghost" size="sm" onClick={() => setStep(2)}>
                    <Pencil aria-hidden />
                    {t.edit}
                  </Button>
                </div>
                <p className="mt-2.5 text-sm font-bold">
                  {paymentMethod === "cod" ? t.cod : t.online}
                </p>
              </section>

              {/* Items */}
              <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
                <h2 className="text-base font-extrabold">
                  {t.itemsTitle}{" "}
                  <span className="font-num text-sm text-muted-foreground">({count})</span>
                </h2>
                <ul className="mt-3 flex flex-col divide-y divide-border">
                  {items.map((item) => (
                    <li key={item.key} className="flex items-center gap-3 py-3">
                      <span className="size-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                        {item.image && (
                          <img
                            src={item.image}
                            srcSet={unsplashSrcset(item.image, [112, 224])}
                            sizes="56px"
                            width={112}
                            height={112}
                            alt={item.name[locale]}
                            className="size-full object-cover"
                            loading="lazy"
                            decoding="async"
                          />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-1 block text-sm font-bold">
                          {item.name[locale]}
                        </span>
                        <span className="font-num text-xs text-muted-foreground">
                          ×{item.quantity} · {egp(item.price)}
                        </span>
                      </span>
                      <span className="font-num text-sm font-extrabold">
                        {egp(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Error panel */}
              {errorKind && (
                <div
                  role="alert"
                  className="rounded-2xl border border-destructive/30 bg-destructive-soft p-4"
                >
                  <p className="text-sm font-extrabold text-destructive dark:text-red-200">
                    {errorKind === "stock"
                      ? t.stockError
                      : errorKind === "order"
                        ? t.orderError
                        : t.paymentFailedTitle}
                  </p>
                  {errorKind === "payment" && (
                    <>
                      <p className="mt-1 text-sm leading-6 text-destructive/85 dark:text-red-300/85">
                        {t.paymentFailedBody}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="bg-background"
                          disabled={placing}
                          onClick={() => void handleConfirm()}
                        >
                          {t.retryPayment}
                        </Button>
                        <Button
                          size="sm"
                          disabled={placing}
                          onClick={() => void handleConfirm("cod")}
                        >
                          {t.useCodInstead}
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              )}

              <Button
                size="lg"
                className="h-13 w-full rounded-xl text-base"
                disabled={placing}
                onClick={() => void handleConfirm()}
              >
                {placing ? (
                  <>
                    <Loader2 className="animate-spin" aria-hidden />
                    {t.placing}
                  </>
                ) : (
                  <>
                    <Lock aria-hidden />
                    {t.confirmOrder} · {egp(grandTotal)}
                  </>
                )}
              </Button>
            </div>
          )}
        </div>

        {/* ------------------------------------------------------------ Summary */}
        <aside className="rounded-2xl border border-border bg-card p-5 shadow-soft lg:sticky lg:top-36">
          <h2 className="text-base font-extrabold">{t.reviewTitle}</h2>
          <dl className="mt-4 flex flex-col gap-2.5 text-sm">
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
                {ratesLoading && !shipping.governorateSlug ? (
                  <Skeleton className="h-4 w-14" />
                ) : shippingFee === 0 ? (
                  dict.cart.free
                ) : (
                  egp(shippingFee)
                )}
              </dd>
            </div>
            <Separator />
            <div className="flex items-center justify-between text-base">
              <dt className="font-extrabold">{dict.cart.total}</dt>
              <dd className="font-num text-xl font-black text-primary dark:text-foreground">
                {egp(grandTotal)}
              </dd>
            </div>
          </dl>
          <p className="mt-3 flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
            <Truck className="size-3.5 shrink-0" aria-hidden />
            {t.shippingFeeNote} ({egp(FREE_SHIPPING_THRESHOLD)})
          </p>
          {rate && shippingFee > 0 && (
            <p className="mt-1 text-xs font-semibold text-muted-foreground">
              {governorateName(rate.slug, locale, rates)}: {egp(rate.fee)}
            </p>
          )}
        </aside>
      </div>
    </section>
  )
}
