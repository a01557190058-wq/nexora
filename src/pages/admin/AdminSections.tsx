import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react"
import { Link, useParams } from "react-router-dom"
import { ImagePlus, Loader2, Pencil, Plus } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useCatalog } from "@/context/CatalogContext"
import { useLanguage } from "@/context/LanguageContext"
import { useStoreSettings } from "@/context/StoreSettingsContext"
import {
  deleteDiscountCode,
  fetchDiscountCodes,
  saveDiscountCode,
  setDiscountCodeActive,
  type DiscountCode,
} from "@/services/discountService"
import {
  deleteAdminCategory,
  fetchAdminCategories,
  fetchAdminShippingRates,
  fetchCustomerOrders,
  fetchCustomers,
  saveAdminCategory,
  saveShippingRates,
  uploadProductImages,
  type AdminCustomer,
} from "@/services/adminService"
import { saveStoreSettings, type StoreSettings } from "@/services/settingsService"
import type { ShippingRate } from "@/lib/shipping"
import type { PlacedOrder } from "@/services/orderService"
import type { Category } from "@/types/product"
import { slugify } from "./ProductsAdmin"
import {
  ActiveSwitch,
  AdminErrorState,
  AdminPageTitle,
  ConfirmDeleteButton,
  OrderStatusBadge,
  TableSkeleton,
} from "./shared"
import { cn } from "@/lib/utils"

const inputCls = "mt-1.5 h-10 rounded-lg shadow-none"

/* --------------------------------------------------------------- Categories */

export function CategoriesAdminPage() {
  const { dict, locale } = useLanguage()
  const { products, refetch } = useCatalog()
  const t = dict.admin.categories

  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [editing, setEditing] = useState<Category | "new" | null>(null)
  const [form, setForm] = useState({ slug: "", nameAr: "", nameEn: "", descAr: "", descEn: "", image: "" })
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(false)
    try {
      setCategories(await fetchAdminCategories())
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load, reloadKey])

  const startEdit = (c: Category) => {
    setEditing(c)
    setForm({
      slug: c.slug,
      nameAr: c.name.ar,
      nameEn: c.name.en,
      descAr: c.description.ar,
      descEn: c.description.en,
      image: c.image,
    })
  }

  const startNew = () => {
    setEditing("new")
    setForm({ slug: "", nameAr: "", nameEn: "", descAr: "", descEn: "", image: "" })
  }

  const onSave = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.nameAr.trim() || !form.nameEn.trim()) {
      toast.error(dict.contact.required)
      return
    }
    const slug = form.slug.trim() ? slugify(form.slug) : slugify(form.nameEn)
    setSaving(true)
    try {
      await saveAdminCategory(
        {
          slug,
          name: { ar: form.nameAr, en: form.nameEn },
          description: { ar: form.descAr, en: form.descEn },
          image: form.image,
        },
        editing && editing !== "new" ? editing.slug : undefined,
      )
      refetch()
      toast.success(dict.admin.saved)
      setEditing(null)
      await load()
    } catch {
      toast.error(dict.admin.loadError)
    } finally {
      setSaving(false)
    }
  }

  const onDelete = async (slug: string) => {
    try {
      await deleteAdminCategory(slug)
      refetch()
      toast.success(dict.admin.deleted)
      await load()
    } catch {
      toast.error(dict.admin.loadError)
    }
  }

  return (
    <>
      <AdminPageTitle title={t.title}>
        <Button className="rounded-xl" onClick={startNew}>
          <Plus aria-hidden />
          {t.add}
        </Button>
      </AdminPageTitle>

      {editing && (
        <form
          onSubmit={onSave}
          noValidate
          className="mb-4 max-w-2xl rounded-2xl border border-border bg-card p-5 shadow-soft"
        >
          <h2 className="text-base font-extrabold">
            {editing === "new" ? t.add : t.edit}
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="cat-name-ar">{t.nameAr}</Label>
              <Input id="cat-name-ar" value={form.nameAr} onChange={(e) => setForm((f) => ({ ...f, nameAr: e.target.value }))} className={inputCls} />
            </div>
            <div>
              <Label htmlFor="cat-name-en">{t.nameEn}</Label>
              <Input id="cat-name-en" dir="ltr" value={form.nameEn} onChange={(e) => setForm((f) => ({ ...f, nameEn: e.target.value }))} className={inputCls} />
            </div>
            <div>
              <Label htmlFor="cat-slug">{t.slug}</Label>
              <Input id="cat-slug" dir="ltr" value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} placeholder={slugify(form.nameEn) || "auto"} className={inputCls} />
            </div>
            <div>
              <Label htmlFor="cat-image">{t.image}</Label>
              <Input id="cat-image" dir="ltr" value={form.image} onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))} className={inputCls} />
            </div>
            <div>
              <Label htmlFor="cat-desc-ar">{t.descAr}</Label>
              <Input id="cat-desc-ar" value={form.descAr} onChange={(e) => setForm((f) => ({ ...f, descAr: e.target.value }))} className={inputCls} />
            </div>
            <div>
              <Label htmlFor="cat-desc-en">{t.descEn}</Label>
              <Input id="cat-desc-en" dir="ltr" value={form.descEn} onChange={(e) => setForm((f) => ({ ...f, descEn: e.target.value }))} className={inputCls} />
            </div>
          </div>
          <div className="mt-5 flex gap-2">
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="animate-spin" aria-hidden /> : null}
              {dict.admin.save}
            </Button>
            <Button type="button" variant="ghost" onClick={() => setEditing(null)}>
              {dict.admin.cancel}
            </Button>
          </div>
        </form>
      )}

      {loading ? (
        <TableSkeleton rows={4} />
      ) : error ? (
        <AdminErrorState onRetry={() => setReloadKey((k) => k + 1)} />
      ) : categories.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center text-sm font-bold text-muted-foreground">
          {t.noCategories}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-soft">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/60 text-xs text-muted-foreground">
                <th className="p-3 text-start font-extrabold">{t.title}</th>
                <th className="p-3 text-start font-extrabold">{t.slug}</th>
                <th className="p-3 text-start font-extrabold">{t.productsCount}</th>
                <th className="p-3 text-start font-extrabold">{dict.admin.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {categories.map((c) => (
                <tr key={c.slug} className="transition-colors hover:bg-muted/50">
                  <td className="p-3">
                    <span className="flex items-center gap-3">
                      <img src={c.image} alt={c.name[locale]} className="size-11 rounded-lg object-cover" loading="lazy" />
                      <span className="font-bold">{c.name[locale]}</span>
                    </span>
                  </td>
                  <td className="font-num p-3 text-muted-foreground">{c.slug}</td>
                  <td className="font-num p-3 font-bold">
                    {products.filter((p) => p.category === c.slug).length}
                  </td>
                  <td className="p-3">
                    <span className="flex items-center gap-1">
                      <Button variant="ghost" size="sm" onClick={() => startEdit(c)}>
                        <Pencil aria-hidden />
                        {dict.admin.edit}
                      </Button>
                      <ConfirmDeleteButton label={dict.admin.delete} onConfirm={() => onDelete(c.slug)} />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}

/* ---------------------------------------------------------------- Customers */

function useCustomers() {
  const [customers, setCustomers] = useState<AdminCustomer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      setError(false)
      try {
        const data = await fetchCustomers()
        if (!cancelled) setCustomers(data)
      } catch {
        if (!cancelled) setError(true)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  return { customers, loading, error, retry: () => setReloadKey((k) => k + 1) }
}

export function CustomersAdminPage() {
  const { dict, egp } = useLanguage()
  const t = dict.admin.customers
  const { customers, loading, error, retry } = useCustomers()
  const [search, setSearch] = useState("")

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return customers
    return customers.filter(
      (c) =>
        c.fullName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.includes(q),
    )
  }, [customers, search])

  return (
    <>
      <AdminPageTitle title={t.title} />
      <div className="mb-4 max-w-md">
        <Input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t.searchPlaceholder}
          aria-label={t.searchPlaceholder}
          className="h-10 rounded-lg shadow-none"
        />
      </div>
      {loading ? (
        <TableSkeleton rows={6} />
      ) : error ? (
        <AdminErrorState onRetry={retry} />
      ) : filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center text-sm font-bold text-muted-foreground">
          {t.noCustomers}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-soft">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/60 text-xs text-muted-foreground">
                <th className="p-3 text-start font-extrabold">{t.name}</th>
                <th className="p-3 text-start font-extrabold">{t.email}</th>
                <th className="p-3 text-start font-extrabold">{t.phone}</th>
                <th className="p-3 text-start font-extrabold">{t.orders}</th>
                <th className="p-3 text-start font-extrabold">{t.totalSpent}</th>
                <th className="p-3 text-start font-extrabold">{t.lastOrder}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((c) => (
                <tr key={c.id} className="transition-colors hover:bg-muted/50">
                  <td className="p-3">
                    <span className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground"
                      >
                        {c.fullName.split(" ").map((w) => w[0]).slice(0, 2).join("") || "؟"}
                      </span>
                      <Link
                        to={`/admin/customers/${encodeURIComponent(c.id)}`}
                        className="font-bold text-primary hover:underline"
                      >
                        {c.fullName || c.email}
                      </Link>
                    </span>
                  </td>
                  <td className="font-num p-3 text-muted-foreground" dir="ltr">
                    {c.email}
                  </td>
                  <td className="font-num p-3" dir="ltr">
                    {c.phone || "—"}
                  </td>
                  <td className="font-num p-3 font-bold">{c.ordersCount}</td>
                  <td className="font-num p-3 font-extrabold">{egp(c.totalSpent)}</td>
                  <td className="font-num p-3 text-muted-foreground">
                    {c.lastOrderAt ? c.lastOrderAt.slice(0, 10) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}

export function CustomerDetailsPage() {
  const { id } = useParams()
  const { dict, egp } = useLanguage()
  const t = dict.admin.customers
  const { customers, loading: loadingCustomers } = useCustomers()
  const [orders, setOrders] = useState<PlacedOrder[]>([])

  const customerId = id ? decodeURIComponent(id) : ""
  const customer = customers.find((c) => c.id === customerId || c.email === customerId)

  useEffect(() => {
    if (!customer) return
    let cancelled = false
    fetchCustomerOrders(customer.id)
      .then((o) => {
        if (!cancelled) setOrders(o)
      })
      .catch(() => {
        if (!cancelled) setOrders([])
      })
    return () => {
      cancelled = true
    }
  }, [customer])

  if (loadingCustomers) {
    return <TableSkeleton rows={5} />
  }

  if (!customer) {
    return (
      <p className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center text-sm font-bold text-muted-foreground">
        {t.noCustomers}
      </p>
    )
  }

  return (
    <>
      <AdminPageTitle title={customer.fullName || customer.email} subtitle={t.details} />
      <div className="mb-4 grid gap-3 sm:grid-cols-4">
        {[
          { label: t.email, value: customer.email },
          { label: t.phone, value: customer.phone || "—" },
          { label: t.orders, value: String(customer.ordersCount) },
          { label: t.totalSpent, value: egp(customer.totalSpent) },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-border bg-card p-4 shadow-soft">
            <p className="text-xs font-extrabold uppercase tracking-wide text-muted-foreground">{s.label}</p>
            <p className="font-num mt-1.5 truncate text-base font-black" dir={s.label === t.email || s.label === t.phone ? "ltr" : undefined}>
              {s.value}
            </p>
          </div>
        ))}
      </div>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
        <h2 className="mb-3 text-base font-extrabold">{t.orderHistory}</h2>
        {orders.length === 0 ? (
          <p className="text-sm font-bold text-muted-foreground">{dict.accountPage.noOrders}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground">
                  <th className="pb-2 text-start font-extrabold">#</th>
                  <th className="pb-2 text-start font-extrabold">{dict.admin.orders.date}</th>
                  <th className="pb-2 text-start font-extrabold">{dict.admin.orders.total}</th>
                  <th className="pb-2 text-start font-extrabold">{dict.admin.orders.changeStatus}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-2.5">
                      <Link to={`/admin/orders/${o.id}`} className="font-num font-extrabold text-primary hover:underline">
                        {o.orderNumber}
                      </Link>
                    </td>
                    <td className="font-num py-2.5 text-muted-foreground">{o.createdAt.slice(0, 10)}</td>
                    <td className="font-num py-2.5 font-bold">{egp(o.total)}</td>
                    <td className="py-2.5">
                      <OrderStatusBadge status={o.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}

/* ----------------------------------------------------------------- Discounts */

const EMPTY_DISCOUNT_FORM = {
  code: "",
  description: "",
  type: "percent" as DiscountCode["type"],
  value: "",
  minOrderAmount: "",
  maxUses: "",
  startsAt: "",
  expiresAt: "",
  isActive: true,
}

export function DiscountsAdminPage() {
  const { dict } = useLanguage()
  const t = dict.admin.discounts
  const [codes, setCodes] = useState<DiscountCode[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(EMPTY_DISCOUNT_FORM)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(false)
    try {
      setCodes(await fetchDiscountCodes())
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load, reloadKey])

  const notifyCodesChanged = () => window.dispatchEvent(new Event("nexora-discounts-changed"))

  const startEdit = (c: DiscountCode) => {
    setEditingId(c.id)
    setShowForm(true)
    setForm({
      code: c.code,
      description: c.description,
      type: c.type,
      value: String(c.value),
      minOrderAmount: c.minOrderAmount != null ? String(c.minOrderAmount) : "",
      maxUses: c.maxUses != null ? String(c.maxUses) : "",
      startsAt: c.startsAt ? c.startsAt.slice(0, 16) : "",
      expiresAt: c.expiresAt ? c.expiresAt.slice(0, 16) : "",
      isActive: c.isActive,
    })
  }

  const onSave = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.code.trim() || !Number(form.value)) {
      toast.error(dict.contact.required)
      return
    }
    setSaving(true)
    try {
      await saveDiscountCode({
        ...(editingId ? { id: editingId } : {}),
        code: form.code.trim().toUpperCase(),
        description: form.description,
        type: form.type,
        value: Number(form.value),
        minOrderAmount: form.minOrderAmount ? Number(form.minOrderAmount) : null,
        maxUses: form.maxUses ? Number(form.maxUses) : null,
        startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : null,
        expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : null,
        isActive: form.isActive,
      })
      notifyCodesChanged()
      toast.success(dict.admin.saved)
      setShowForm(false)
      setEditingId(null)
      setForm(EMPTY_DISCOUNT_FORM)
      await load()
    } catch {
      toast.error(dict.admin.loadError)
    } finally {
      setSaving(false)
    }
  }

  const onToggle = async (c: DiscountCode, next: boolean) => {
    setCodes((prev) => prev.map((x) => (x.id === c.id ? { ...x, isActive: next } : x)))
    try {
      await setDiscountCodeActive(c.id, next)
      notifyCodesChanged()
    } catch {
      toast.error(dict.admin.loadError)
      setCodes((prev) => prev.map((x) => (x.id === c.id ? { ...x, isActive: !next } : x)))
    }
  }

  const onDelete = async (id: string) => {
    try {
      await deleteDiscountCode(id)
      notifyCodesChanged()
      toast.success(dict.admin.deleted)
      await load()
    } catch {
      toast.error(dict.admin.loadError)
    }
  }

  return (
    <>
      <AdminPageTitle title={t.title}>
        <Button
          className="rounded-xl"
          onClick={() => {
            setEditingId(null)
            setForm(EMPTY_DISCOUNT_FORM)
            setShowForm((v) => !v)
          }}
        >
          <Plus aria-hidden />
          {t.add}
        </Button>
      </AdminPageTitle>

      {showForm && (
        <form onSubmit={onSave} noValidate className="mb-4 max-w-2xl rounded-2xl border border-border bg-card p-5 shadow-soft">
          <h2 className="text-base font-extrabold">{editingId ? t.edit : t.add}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="dc-code">{t.code}</Label>
              <Input id="dc-code" dir="ltr" value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))} className={cn(inputCls, "uppercase")} />
            </div>
            <div>
              <Label htmlFor="dc-desc">{t.description}</Label>
              <Input id="dc-desc" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className={inputCls} />
            </div>
            <div>
              <Label htmlFor="dc-type">{t.type}</Label>
              <select
                id="dc-type"
                value={form.type}
                onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as DiscountCode["type"] }))}
                className="mt-1.5 h-10 w-full cursor-pointer rounded-lg border border-input bg-background px-3 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="percent">{t.percent}</option>
                <option value="fixed">{t.fixed}</option>
              </select>
            </div>
            <div>
              <Label htmlFor="dc-value">{t.value}</Label>
              <Input id="dc-value" type="number" min="0" dir="ltr" value={form.value} onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))} className={inputCls} />
            </div>
            <div>
              <Label htmlFor="dc-min">{t.minOrder}</Label>
              <Input id="dc-min" type="number" min="0" dir="ltr" value={form.minOrderAmount} onChange={(e) => setForm((f) => ({ ...f, minOrderAmount: e.target.value }))} className={inputCls} />
            </div>
            <div>
              <Label htmlFor="dc-max">{t.maxUses}</Label>
              <Input id="dc-max" type="number" min="0" dir="ltr" value={form.maxUses} onChange={(e) => setForm((f) => ({ ...f, maxUses: e.target.value }))} className={inputCls} />
            </div>
            <div>
              <Label htmlFor="dc-starts">{t.startsAt}</Label>
              <Input id="dc-starts" type="datetime-local" dir="ltr" value={form.startsAt} onChange={(e) => setForm((f) => ({ ...f, startsAt: e.target.value }))} className={inputCls} />
            </div>
            <div>
              <Label htmlFor="dc-expires">{t.expiresAt}</Label>
              <Input id="dc-expires" type="datetime-local" dir="ltr" value={form.expiresAt} onChange={(e) => setForm((f) => ({ ...f, expiresAt: e.target.value }))} className={inputCls} />
            </div>
          </div>
          <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-sm font-bold">
            <Checkbox checked={form.isActive} onCheckedChange={(v) => setForm((f) => ({ ...f, isActive: v === true }))} />
            {t.active}
          </label>
          <div className="mt-5 flex gap-2">
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="animate-spin" aria-hidden /> : null}
              {dict.admin.save}
            </Button>
            <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>
              {dict.admin.cancel}
            </Button>
          </div>
        </form>
      )}

      {loading ? (
        <TableSkeleton rows={4} />
      ) : error ? (
        <AdminErrorState onRetry={() => setReloadKey((k) => k + 1)} />
      ) : codes.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center text-sm font-bold text-muted-foreground">{t.noCodes}</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-soft">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/60 text-xs text-muted-foreground">
                <th className="p-3 text-start font-extrabold">{t.code}</th>
                <th className="p-3 text-start font-extrabold">{t.type}</th>
                <th className="p-3 text-start font-extrabold">{t.value}</th>
                <th className="p-3 text-start font-extrabold">{t.used}</th>
                <th className="p-3 text-start font-extrabold">{t.expiresAt}</th>
                <th className="p-3 text-start font-extrabold">{t.active}</th>
                <th className="p-3 text-start font-extrabold">{dict.admin.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {codes.map((c) => (
                <tr key={c.id} className="transition-colors hover:bg-muted/50">
                  <td className="p-3">
                    <span className="font-num font-extrabold text-primary">{c.code}</span>
                    {c.description && <span className="block text-xs text-muted-foreground">{c.description}</span>}
                  </td>
                  <td className="p-3 font-bold">{c.type === "percent" ? t.percent : t.fixed}</td>
                  <td className="font-num p-3 font-extrabold">{c.value}{c.type === "percent" ? "%" : ""}</td>
                  <td className="font-num p-3">
                    {c.usedCount}{c.maxUses != null ? ` / ${c.maxUses}` : ` · ${t.unlimited}`}
                  </td>
                  <td className="font-num p-3 text-muted-foreground" dir="ltr">
                    {c.expiresAt ? c.expiresAt.slice(0, 10) : "—"}
                  </td>
                  <td className="p-3">
                    <ActiveSwitch checked={c.isActive} label={t.active} onChange={(next) => void onToggle(c, next)} />
                  </td>
                  <td className="p-3">
                    <span className="flex items-center gap-1">
                      <Button variant="ghost" size="sm" onClick={() => startEdit(c)}>
                        <Pencil aria-hidden />
                        {dict.admin.edit}
                      </Button>
                      <ConfirmDeleteButton label={dict.admin.delete} onConfirm={() => onDelete(c.id)} />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}

/* ------------------------------------------------------------ Shipping admin */

export function ShippingAdminPage() {
  const { dict, locale } = useLanguage()
  const t = dict.admin.shippingAdmin
  const [rates, setRates] = useState<ShippingRate[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      try {
        const data = await fetchAdminShippingRates()
        if (!cancelled) setRates(data)
      } catch {
        if (!cancelled) setError(true)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  const onSaveAll = async () => {
    setSaving(true)
    try {
      await saveShippingRates(rates)
      toast.success(dict.admin.saved)
    } catch {
      toast.error(dict.admin.loadError)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <AdminPageTitle title={t.title}>
        <Button className="rounded-xl" onClick={() => void onSaveAll()} disabled={saving || loading}>
          {saving ? <Loader2 className="animate-spin" aria-hidden /> : null}
          {t.saveAll}
        </Button>
      </AdminPageTitle>
      <p className="mb-4 text-sm font-semibold text-muted-foreground">{t.note}</p>

      {loading ? (
        <TableSkeleton rows={10} />
      ) : error ? (
        <AdminErrorState onRetry={() => setReloadKey((k) => k + 1)} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-soft">
          <table className="w-full min-w-[520px] text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/60 text-xs text-muted-foreground">
                <th className="p-3 text-start font-extrabold">{t.governorate}</th>
                <th className="p-3 text-start font-extrabold">{t.fee}</th>
                <th className="p-3 text-start font-extrabold">{t.active}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rates.map((r, idx) => (
                <tr key={r.slug} className="transition-colors hover:bg-muted/50">
                  <td className="p-3 font-bold">{r.name[locale]}</td>
                  <td className="p-3">
                    <Input
                      type="number"
                      min="0"
                      dir="ltr"
                      value={r.fee}
                      aria-label={`${t.fee} — ${r.name[locale]}`}
                      onChange={(e) =>
                        setRates((prev) =>
                          prev.map((x, j) => (j === idx ? { ...x, fee: Number(e.target.value) || 0 } : x)),
                        )
                      }
                      className="h-10 w-32 rounded-lg shadow-none"
                    />
                  </td>
                  <td className="p-3">
                    <ActiveSwitch
                      checked={r.isActive !== false}
                      label={t.active}
                      onChange={(next) =>
                        setRates((prev) =>
                          prev.map((x, j) => (j === idx ? { ...x, isActive: next } : x)),
                        )
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}

/* -------------------------------------------------------------- Store settings */

export function SettingsAdminPage() {
  const { dict } = useLanguage()
  const { settings, refetch } = useStoreSettings()
  const t = dict.admin.settings
  const [form, setForm] = useState<StoreSettings>(settings)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    setForm(settings)
  }, [settings])

  const set = (key: keyof StoreSettings) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  const onUploadLogo = async (file: File | undefined) => {
    if (!file) return
    setUploading(true)
    try {
      const [url] = await uploadProductImages([file])
      if (url) setForm((f) => ({ ...f, logoUrl: url }))
    } catch {
      toast.error(dict.admin.loadError)
    } finally {
      setUploading(false)
    }
  }

  const onSave = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await saveStoreSettings(form)
      refetch()
      toast.success(dict.admin.saved)
    } catch {
      toast.error(dict.admin.loadError)
    } finally {
      setSaving(false)
    }
  }

  const fields: { key: keyof StoreSettings; label: string; dir?: "ltr" }[] = [
    { key: "nameAr", label: t.storeNameAr },
    { key: "nameEn", label: t.storeNameEn, dir: "ltr" },
    { key: "contactEmail", label: t.contactEmail, dir: "ltr" },
    { key: "contactPhone", label: t.contactPhone, dir: "ltr" },
    { key: "addressAr", label: t.addressAr },
    { key: "addressEn", label: t.addressEn, dir: "ltr" },
  ]

  const socials: { key: keyof StoreSettings; label: string }[] = [
    { key: "socialFacebook", label: t.facebook },
    { key: "socialInstagram", label: t.instagram },
    { key: "socialX", label: t.x },
    { key: "socialYoutube", label: t.youtube },
    { key: "socialTiktok", label: t.tiktok },
  ]

  return (
    <>
      <AdminPageTitle title={t.title} />
      <form onSubmit={onSave} noValidate className="max-w-3xl rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map(({ key, label, dir }) => (
            <div key={key}>
              <Label htmlFor={`set-${key}`}>{label}</Label>
              <Input id={`set-${key}`} dir={dir} value={form[key]} onChange={set(key)} className={inputCls} />
            </div>
          ))}
          <div className="sm:col-span-2">
            <Label>{t.logo}</Label>
            <div className="mt-1.5 flex flex-wrap items-center gap-3">
              {form.logoUrl ? (
                <img src={form.logoUrl} alt={t.logo} className="h-12 w-12 rounded-xl border border-border object-contain" />
              ) : null}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                id="set-logo-upload"
                onChange={(e) => void onUploadLogo(e.target.files?.[0])}
              />
              <Button type="button" variant="outline" disabled={uploading} onClick={() => document.getElementById("set-logo-upload")?.click()}>
                {uploading ? <Loader2 className="animate-spin" aria-hidden /> : <ImagePlus aria-hidden />}
                {t.uploadLogo}
              </Button>
              <Input dir="ltr" value={form.logoUrl} onChange={set("logoUrl")} placeholder={t.logoUrl} aria-label={t.logoUrl} className="h-10 max-w-xs flex-1 rounded-lg shadow-none" />
            </div>
          </div>
        </div>

        <h2 className="mb-3 mt-7 text-sm font-extrabold uppercase tracking-wide text-muted-foreground">
          {t.socials}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {socials.map(({ key, label }) => (
            <div key={key}>
              <Label htmlFor={`set-${key}`}>{label}</Label>
              <Input id={`set-${key}`} dir="ltr" value={form[key]} onChange={set(key)} className={inputCls} />
            </div>
          ))}
        </div>

        <p className="mt-5 rounded-xl bg-muted/70 px-4 py-3 text-xs font-bold leading-5 text-muted-foreground dark:bg-muted">
          {t.savedNote}
        </p>
        <Button type="submit" size="lg" className="mt-5 rounded-xl" disabled={saving}>
          {saving ? <Loader2 className="animate-spin" aria-hidden /> : null}
          {dict.admin.save}
        </Button>
      </form>
    </>
  )
}
