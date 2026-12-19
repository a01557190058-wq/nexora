import { useEffect, useState, type FormEvent } from "react"
import { Link, useLocation } from "react-router-dom"
import {
  Heart,
  Loader2,
  MapPin,
  Package,
  Plus,
  Trash2,
  UserRound,
} from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/context/AuthContext"
import { useCatalog } from "@/context/CatalogContext"
import { Seo } from "@/components/seo/Seo"
import { useLanguage } from "@/context/LanguageContext"
import { useWishlist } from "@/context/WishlistContext"
import { governorateName, isValidEgyptianPhone, type ShippingRate } from "@/lib/shipping"
import { cn } from "@/lib/utils"
import { ProductCard } from "@/components/product/ProductCard"
import {
  addAddress,
  deleteAddress,
  fetchAddresses,
  fetchProfile,
  saveProfile,
  type SavedAddress,
} from "@/services/accountService"
import { fetchShippingRates, fetchUserOrders, type PlacedOrder } from "@/services/orderService"

const inputCls = "mt-2 h-11 rounded-xl"

export function AccountPage() {
  const { dict, locale, egp } = useLanguage()
  const { user, isConfigured } = useAuth()
  const { products } = useCatalog()
  const { ids: wishlistIds } = useWishlist()
  const location = useLocation()
  const t = dict.accountPage

  const [profile, setProfile] = useState({ fullName: "", phone: "" })
  const [addresses, setAddresses] = useState<SavedAddress[]>([])
  const [orders, setOrders] = useState<PlacedOrder[]>([])
  const [rates, setRates] = useState<ShippingRate[]>([])
  const [loading, setLoading] = useState(true)
  const [savingProfile, setSavingProfile] = useState(false)
  const [showAddressForm, setShowAddressForm] = useState(false)
  const [addressDraft, setAddressDraft] = useState({
    label: "",
    fullName: "",
    phone: "",
    governorateSlug: "",
    city: "",
    addressLine: "",
    notes: "",
    isDefault: false,
  })
  const [addressErrors, setAddressErrors] = useState<Record<string, string>>({})

  const initialTab = location.pathname.includes("/orders") ? "orders" : "profile"

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const [p, addrs, ords, rts] = await Promise.all([
          fetchProfile(user?.id ?? null, (user?.user_metadata?.full_name as string) ?? ""),
          fetchAddresses(user?.id ?? null),
          fetchUserOrders(user?.id ?? null),
          fetchShippingRates(),
        ])
        if (cancelled) return
        setProfile(p)
        setAddresses(addrs)
        setOrders(ords)
        setRates(rts)
        const first = addrs.find((a) => a.isDefault) ?? addrs[0]
        if (first) {
          setAddressDraft((d) => ({
            ...d,
            fullName: first.fullName,
            phone: first.phone,
            governorateSlug: first.governorateSlug,
            city: first.city,
            addressLine: first.addressLine,
          }))
        }
      } catch (err) {
        console.error("[NEXORA] Failed to load account data:", err)
        if (!cancelled) toast.error(dict.catalogError.title)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

  const onSaveProfile = async (e: FormEvent) => {
    e.preventDefault()
    if (!profile.fullName.trim()) {
      toast.error(dict.contact.required)
      return
    }
    if (profile.phone.trim() && !isValidEgyptianPhone(profile.phone)) {
      toast.error(dict.checkout.phoneInvalid)
      return
    }
    setSavingProfile(true)
    try {
      await saveProfile(user?.id ?? null, profile)
      toast.success(t.saved)
    } catch {
      toast.error(dict.catalogError.title)
    } finally {
      setSavingProfile(false)
    }
  }

  const onAddAddress = async (e: FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!addressDraft.fullName.trim()) errs.fullName = dict.contact.required
    if (!isValidEgyptianPhone(addressDraft.phone)) errs.phone = dict.checkout.phoneInvalid
    if (!addressDraft.governorateSlug) errs.governorateSlug = dict.contact.required
    if (!addressDraft.city.trim()) errs.city = dict.contact.required
    if (addressDraft.addressLine.trim().length < 8) errs.addressLine = dict.contact.required
    setAddressErrors(errs)
    if (Object.keys(errs).length) return

    try {
      const created = await addAddress(user?.id ?? null, {
        label: addressDraft.label,
        fullName: addressDraft.fullName,
        phone: addressDraft.phone,
        governorateSlug: addressDraft.governorateSlug,
        city: addressDraft.city,
        addressLine: addressDraft.addressLine,
        notes: addressDraft.notes || undefined,
        isDefault: addressDraft.isDefault || addresses.length === 0,
      })
      setAddresses((prev) =>
        created.isDefault
          ? [...prev.map((a) => ({ ...a, isDefault: false })), created]
          : [...prev, created],
      )
      setShowAddressForm(false)
      setAddressDraft({
        label: "",
        fullName: addressDraft.fullName,
        phone: addressDraft.phone,
        governorateSlug: addressDraft.governorateSlug,
        city: "",
        addressLine: "",
        notes: "",
        isDefault: false,
      })
      toast.success(t.addressSaved)
    } catch {
      toast.error(dict.catalogError.title)
    }
  }

  const onDeleteAddress = async (id: string) => {
    try {
      await deleteAddress(user?.id ?? null, id)
      setAddresses((prev) => prev.filter((a) => a.id !== id))
      toast.success(t.addressDeleted)
    } catch {
      toast.error(dict.catalogError.title)
    }
  }

  const wishlistedProducts = wishlistIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))

  const dateFmt = new Intl.DateTimeFormat(locale === "ar" ? "ar-EG-u-nu-latn" : "en-EG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })

  const statusLabel = (status: string) =>
    (t.status as Record<string, string>)[status] ?? status

  const addrError = (key: string) =>
    addressErrors[key] ? (
      <p role="alert" className="mt-1.5 text-xs font-bold text-destructive">
        {addressErrors[key]}
      </p>
    ) : null

  const tabBtn = "flex items-center gap-1.5"

  return (
    <section className="container-nexora py-8 sm:py-12">
      <Seo title={dict.auth.myAccount} description={dict.seoMeta.account} path="/account" noindex />
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
            {dict.auth.myAccount}
          </h1>
          {user?.email ? (
            <p className="font-num mt-1 text-sm font-bold text-muted-foreground" dir="ltr">
              {user.email}
            </p>
          ) : (
            <p className="mt-1 text-sm font-bold text-muted-foreground">{t.demoNotice}</p>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col gap-4" aria-busy="true">
          <Skeleton className="h-12 w-full max-w-md rounded-xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      ) : (
        <Tabs defaultValue={initialTab} className="w-full">
          <TabsList className="w-full justify-start overflow-x-auto sm:w-auto" aria-label={dict.auth.myAccount}>
            <TabsTrigger value="profile">
              <span className={tabBtn}>
                <UserRound className="size-4" aria-hidden />
                {t.profile}
              </span>
            </TabsTrigger>
            <TabsTrigger value="addresses">
              <span className={tabBtn}>
                <MapPin className="size-4" aria-hidden />
                {t.addresses}
              </span>
            </TabsTrigger>
            <TabsTrigger value="orders">
              <span className={tabBtn}>
                <Package className="size-4" aria-hidden />
                {t.orders}
                {orders.length > 0 && (
                  <span className="font-num ms-1 text-xs opacity-70">({orders.length})</span>
                )}
              </span>
            </TabsTrigger>
            <TabsTrigger value="wishlist">
              <span className={tabBtn}>
                <Heart className="size-4" aria-hidden />
                {dict.wishlist.title}
              </span>
            </TabsTrigger>
          </TabsList>

          {/* -------------------------------------------------------- Profile */}
          <TabsContent value="profile">
            <form
              onSubmit={onSaveProfile}
              noValidate
              className="max-w-xl rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-7"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="acc-name">{dict.auth.fullName}</Label>
                  <Input
                    id="acc-name"
                    value={profile.fullName}
                    onChange={(e) => setProfile((p) => ({ ...p, fullName: e.target.value }))}
                    className={inputCls}
                    autoComplete="name"
                  />
                </div>
                <div>
                  <Label htmlFor="acc-phone">{dict.checkout.phone}</Label>
                  <Input
                    id="acc-phone"
                    type="tel"
                    inputMode="tel"
                    dir="ltr"
                    value={profile.phone}
                    onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                    placeholder={dict.checkout.phonePlaceholder}
                    className={cn(inputCls, "text-start")}
                    autoComplete="tel"
                  />
                </div>
                {user?.email && (
                  <div className="sm:col-span-2">
                    <Label htmlFor="acc-email">{dict.auth.email}</Label>
                    <Input id="acc-email" value={user.email} disabled dir="ltr" className={inputCls} />
                  </div>
                )}
              </div>
              <Button type="submit" size="lg" className="mt-6 rounded-xl" disabled={savingProfile}>
                {savingProfile ? <Loader2 className="animate-spin" aria-hidden /> : null}
                {t.save}
              </Button>
            </form>
            {!isConfigured && (
              <p className="mt-4 max-w-xl rounded-xl bg-accent/10 px-4 py-3 text-xs font-bold leading-5 text-muted-foreground">
                {t.demoNotice}
              </p>
            )}
          </TabsContent>

          {/* ------------------------------------------------------ Addresses */}
          <TabsContent value="addresses">
            <div className="flex flex-col gap-4">
              {addresses.length === 0 && !showAddressForm && (
                <div className="rounded-2xl border border-dashed border-border bg-muted/50 p-8 text-center">
                  <p className="text-sm font-bold leading-7 text-muted-foreground">{t.noAddresses}</p>
                </div>
              )}

              <ul className="grid gap-3 sm:grid-cols-2">
                {addresses.map((a) => (
                  <li
                    key={a.id}
                    className="rounded-2xl border border-border bg-card p-4 shadow-soft"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="flex items-center gap-2 text-sm font-extrabold">
                        <MapPin className="size-4 text-primary" aria-hidden />
                        {a.label || a.fullName}
                        {a.isDefault && (
                          <Badge variant="success">{t.isDefault}</Badge>
                        )}
                      </p>
                      <button
                        type="button"
                        aria-label={t.addressDeleted}
                        onClick={() => void onDeleteAddress(a.id)}
                        className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive-soft hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </button>
                    </div>
                    <p className="mt-2 text-sm font-bold">{a.fullName}</p>
                    <p className="mt-0.5 text-sm leading-6 text-muted-foreground">
                      {governorateName(a.governorateSlug, locale, rates)} — {a.city}، {a.addressLine}
                    </p>
                    <p className="font-num mt-1 text-xs font-bold text-muted-foreground" dir="ltr">
                      {a.phone}
                    </p>
                  </li>
                ))}
              </ul>

              {!showAddressForm ? (
                <Button
                  variant="outline"
                  className="w-fit rounded-xl"
                  onClick={() => setShowAddressForm(true)}
                >
                  <Plus aria-hidden />
                  {t.addAddress}
                </Button>
              ) : (
                <form
                  onSubmit={onAddAddress}
                  noValidate
                  className="max-w-2xl rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-6"
                >
                  <h3 className="text-base font-extrabold">{t.addAddress}</h3>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="addr-label">{t.label}</Label>
                      <Input
                        id="addr-label"
                        value={addressDraft.label}
                        onChange={(e) => setAddressDraft((d) => ({ ...d, label: e.target.value }))}
                        placeholder={t.labelPlaceholder}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <Label htmlFor="addr-name">{dict.checkout.fullName}</Label>
                      <Input
                        id="addr-name"
                        value={addressDraft.fullName}
                        onChange={(e) => setAddressDraft((d) => ({ ...d, fullName: e.target.value }))}
                        className={inputCls}
                        aria-invalid={!!addressErrors.fullName}
                      />
                      {addrError("fullName")}
                    </div>
                    <div>
                      <Label htmlFor="addr-phone">{dict.checkout.phone}</Label>
                      <Input
                        id="addr-phone"
                        type="tel"
                        inputMode="tel"
                        dir="ltr"
                        value={addressDraft.phone}
                        onChange={(e) => setAddressDraft((d) => ({ ...d, phone: e.target.value }))}
                        placeholder={dict.checkout.phonePlaceholder}
                        className={cn(inputCls, "text-start")}
                        aria-invalid={!!addressErrors.phone}
                      />
                      {addrError("phone")}
                    </div>
                    <div>
                      <Label htmlFor="addr-gov">{dict.checkout.governorate}</Label>
                      <select
                        id="addr-gov"
                        value={addressDraft.governorateSlug}
                        onChange={(e) =>
                          setAddressDraft((d) => ({ ...d, governorateSlug: e.target.value }))
                        }
                        className="mt-2 h-11 w-full cursor-pointer rounded-xl border border-input bg-background px-3.5 text-sm font-bold shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        aria-invalid={!!addressErrors.governorateSlug}
                      >
                        <option value="">{dict.checkout.selectGovernorate}</option>
                        {rates.map((r) => (
                          <option key={r.slug} value={r.slug}>
                            {r.name[locale]} — {egp(r.fee)}
                          </option>
                        ))}
                      </select>
                      {addrError("governorateSlug")}
                    </div>
                    <div>
                      <Label htmlFor="addr-city">{dict.checkout.city}</Label>
                      <Input
                        id="addr-city"
                        value={addressDraft.city}
                        onChange={(e) => setAddressDraft((d) => ({ ...d, city: e.target.value }))}
                        placeholder={dict.checkout.cityPlaceholder}
                        className={inputCls}
                        aria-invalid={!!addressErrors.city}
                      />
                      {addrError("city")}
                    </div>
                    <div>
                      <Label htmlFor="addr-notes">{dict.checkout.notes}</Label>
                      <Input
                        id="addr-notes"
                        value={addressDraft.notes}
                        onChange={(e) => setAddressDraft((d) => ({ ...d, notes: e.target.value }))}
                        placeholder={dict.checkout.notesPlaceholder}
                        className={inputCls}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Label htmlFor="addr-line">{dict.checkout.addressLine}</Label>
                      <Textarea
                        id="addr-line"
                        value={addressDraft.addressLine}
                        onChange={(e) =>
                          setAddressDraft((d) => ({ ...d, addressLine: e.target.value }))
                        }
                        placeholder={dict.checkout.addressPlaceholder}
                        rows={2}
                        className="mt-2 rounded-xl"
                        aria-invalid={!!addressErrors.addressLine}
                      />
                      {addrError("addressLine")}
                    </div>
                  </div>

                  <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-sm font-bold">
                    <Checkbox
                      checked={addressDraft.isDefault}
                      onCheckedChange={(v) =>
                        setAddressDraft((d) => ({ ...d, isDefault: v === true }))
                      }
                    />
                    {t.isDefault}
                  </label>

                  <div className="mt-5 flex gap-2">
                    <Button type="submit" className="rounded-xl">
                      {t.addAddress}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      className="rounded-xl"
                      onClick={() => setShowAddressForm(false)}
                    >
                      {dict.checkout.back}
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </TabsContent>

          {/* --------------------------------------------------------- Orders */}
          <TabsContent value="orders">
            {orders.length === 0 ? (
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-muted/50 px-6 py-14 text-center">
                <span className="flex size-16 items-center justify-center rounded-full bg-background text-muted-foreground shadow-soft">
                  <Package className="size-7" aria-hidden />
                </span>
                <p className="max-w-sm text-sm font-bold leading-7 text-muted-foreground">
                  {t.noOrders}
                </p>
                <Button asChild className="mt-1 rounded-xl">
                  <Link to="/shop">{dict.cart.startShopping}</Link>
                </Button>
              </div>
            ) : (
              <ul className="flex flex-col gap-4">
                {orders.map((order) => (
                  <li
                    key={order.id}
                    className="rounded-2xl border border-border bg-card p-5 shadow-soft"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-num text-base font-black text-primary dark:text-foreground">
                        #{order.orderNumber}
                      </p>
                      <Badge
                        variant={
                          order.status === "delivered"
                            ? "success"
                            : order.status === "cancelled" || order.status === "returned"
                              ? "destructive"
                              : "secondary"
                        }
                      >
                        {statusLabel(order.status)}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-muted-foreground">
                      {dateFmt.format(new Date(order.createdAt))} ·{" "}
                      {order.paymentMethod === "cod" ? dict.checkout.cod : dict.checkout.online}
                    </p>
                    <ul className="mt-3 flex flex-col gap-1.5 text-sm">
                      {order.items.map((item, i) => (
                        <li key={i} className="flex items-center justify-between gap-3">
                          <span className="min-w-0 truncate font-bold">
                            {item.name[locale] ?? item.name.en}
                            <span className="font-num ms-1.5 text-muted-foreground">
                              ×{item.quantity}
                            </span>
                          </span>
                          <span className="font-num shrink-0 font-bold">
                            {egp(item.unitPrice * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <Separator className="my-3.5" />
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span className="font-semibold text-muted-foreground">
                        {governorateName(order.shippingAddress.governorateSlug, locale, rates)}
                      </span>
                      <span className="font-extrabold">
                        {dict.cart.total}:{" "}
                        <span className="font-num">{egp(order.total)}</span>
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </TabsContent>

          {/* ------------------------------------------------------- Wishlist */}
          <TabsContent value="wishlist">
            {wishlistedProducts.length === 0 ? (
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-muted/50 px-6 py-14 text-center">
                <span className="flex size-16 items-center justify-center rounded-full bg-background text-muted-foreground shadow-soft">
                  <Heart className="size-7" aria-hidden />
                </span>
                <p className="max-w-sm text-sm font-bold leading-7 text-muted-foreground">
                  {dict.wishlist.emptyBody}
                </p>
                <Button asChild className="mt-1 rounded-xl">
                  <Link to="/shop">{dict.wishlist.browseShop}</Link>
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {wishlistedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}
    </section>
  )
}
