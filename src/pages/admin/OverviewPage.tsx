import { useCallback, useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  Package,
  ShoppingBag,
  Users,
} from "lucide-react"

import { Skeleton } from "@/components/ui/skeleton"
import { useLanguage } from "@/context/LanguageContext"
import {
  fetchAdminOrders,
  fetchAdminProducts,
  fetchCustomers,
} from "@/services/adminService"
import type { PlacedOrder } from "@/services/orderService"
import type { Product } from "@/types/product"
import { AdminErrorState, AdminPageTitle, OrderStatusBadge, StatCard, TableSkeleton } from "./shared"
import { cn } from "@/lib/utils"

const DAY = 86_400_000

function startOfDay(d: Date) {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x.getTime()
}

export function OverviewPage() {
  const { dict, locale, egp, isRTL } = useLanguage()
  const t = dict.admin.overview

  const [orders, setOrders] = useState<PlacedOrder[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [newCustomersToday, setNewCustomersToday] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  const load = useCallback(async () => {
    setLoading(true)
    setError(false)
    try {
      const [o, p, c] = await Promise.all([
        fetchAdminOrders({ search: "", status: "all", fromDate: "", toDate: "" }),
        fetchAdminProducts(),
        fetchCustomers(),
      ])
      setOrders(o)
      setProducts(p)
      const today = startOfDay(new Date())
      setNewCustomersToday(
        c.filter((cu) => cu.createdAt && startOfDay(new Date(cu.createdAt)) === today).length,
      )
    } catch (err) {
      console.error("[NEXORA] Overview load failed:", err)
      setError(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load, reloadKey])

  const stats = useMemo(() => {
    const today = startOfDay(new Date())
    const isToday = (iso: string) => startOfDay(new Date(iso)) === today
    const countable = (o: PlacedOrder) => o.status !== "cancelled"
    const todaySales = orders
      .filter((o) => countable(o) && isToday(o.createdAt))
      .reduce((s, o) => s + o.total, 0)
    const ordersToday = orders.filter((o) => isToday(o.createdAt)).length
    const lowStock = products.filter((p) => p.stock <= 5)
    return { todaySales, ordersToday, lowStock }
  }, [orders, products])

  const chart = useMemo(() => {
    const days: { label: string; total: number; iso: string }[] = []
    const now = startOfDay(new Date())
    for (let i = 29; i >= 0; i--) {
      const dayStart = now - i * DAY
      const total = orders
        .filter(
          (o) =>
            o.status !== "cancelled" &&
            startOfDay(new Date(o.createdAt)) === dayStart,
        )
        .reduce((s, o) => s + o.total, 0)
      const d = new Date(dayStart)
      days.push({
        total,
        iso: d.toISOString().slice(0, 10),
        label: new Intl.DateTimeFormat(locale === "ar" ? "ar-EG-u-nu-latn" : "en-EG", {
          day: "numeric",
          month: "short",
        }).format(d),
      })
    }
    return { days, max: Math.max(1, ...days.map((d) => d.total)) }
  }, [orders, locale])

  const latest = orders.slice(0, 6)
  const Arrow = isRTL ? ArrowLeft : ArrowRight

  if (loading) {
    return (
      <div aria-busy="true">
        <AdminPageTitle title={t.title} />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="mt-4 h-64 w-full rounded-2xl" />
        <div className="mt-4">
          <TableSkeleton rows={4} />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <>
        <AdminPageTitle title={t.title} />
        <AdminErrorState onRetry={() => setReloadKey((k) => k + 1)} />
      </>
    )
  }

  return (
    <>
      <AdminPageTitle title={t.title} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          icon={<Banknote className="size-5" aria-hidden />}
          label={t.todaySales}
          value={egp(stats.todaySales)}
        />
        <StatCard
          icon={<ShoppingBag className="size-5" aria-hidden />}
          label={t.ordersCount}
          value={String(orders.length)}
          sub={`${stats.ordersToday} ${t.ordersToday}`}
        />
        <StatCard
          icon={<Users className="size-5" aria-hidden />}
          label={t.newCustomers}
          value={String(newCustomersToday)}
        />
        <StatCard
          danger
          icon={<AlertTriangle className="size-5" aria-hidden />}
          label={t.lowStockAlerts}
          value={String(stats.lowStock.length)}
        />
      </div>

      <div className="mt-4 grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        {/* Sales chart — last 30 days */}
        <section className="min-w-0 rounded-2xl border border-border bg-card p-4 shadow-soft sm:p-5">
          <h2 className="text-base font-extrabold">{t.salesLast30}</h2>
          {chart.days.every((d) => d.total === 0) ? (
            <p className="py-16 text-center text-sm font-bold text-muted-foreground">
              {t.noChartData}
            </p>
          ) : (
            <div className="mt-5 min-w-0">
              <div className="flex h-44 min-w-0 items-end gap-1 sm:gap-1.5" dir="ltr" role="img" aria-label={t.salesLast30}>
                {chart.days.map((d) => (
                  <div
                    key={d.iso}
                    title={`${d.label}: ${egp(d.total)}`}
                    className={cn(
                      "min-w-0 flex-1 rounded-t-md transition-all duration-200 hover:bg-accent",
                      d.total > 0 ? "bg-primary" : "bg-secondary",
                    )}
                    style={{ height: `${Math.max(3, (d.total / chart.max) * 100)}%` }}
                  />
                ))}
              </div>
              <div className="mt-2 flex min-w-0 gap-1 sm:gap-1.5" dir="ltr" aria-hidden="true">
                {chart.days.map((d, i) => (
                  <span
                    key={d.iso}
                    className="font-num min-w-0 flex-1 truncate text-center text-[9px] font-bold text-muted-foreground"
                  >
                    {i % 5 === 0 || i === chart.days.length - 1 ? d.label : ""}
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Low stock */}
        <section className="rounded-2xl border border-border bg-card p-4 shadow-soft sm:p-5">
          <h2 className="text-base font-extrabold">{t.lowStockAlerts}</h2>
          {stats.lowStock.length === 0 ? (
            <p className="mt-3 text-sm font-bold text-muted-foreground">{t.noLowStock}</p>
          ) : (
            <ul className="mt-3 flex flex-col divide-y divide-border">
              {stats.lowStock.slice(0, 6).map((p) => (
                <li key={p.id} className="flex items-center gap-3 py-2.5">
                  <img
                    src={p.image}
                    alt={p.name[locale]}
                    className="size-10 shrink-0 rounded-lg object-cover"
                    loading="lazy"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-1 block text-sm font-bold">{p.name[locale]}</span>
                    <span className="font-num text-xs font-bold text-destructive">
                      {p.stock} {dict.admin.products.stockWord}
                    </span>
                  </span>
                  <Link
                    to={`/admin/products/${p.id}/edit`}
                    className="text-xs font-extrabold text-primary underline-offset-4 hover:underline"
                  >
                    {dict.admin.edit}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Latest orders */}
      <section className="mt-4 rounded-2xl border border-border bg-card p-4 shadow-soft sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-extrabold">
            <Package className="size-4.5 text-primary" aria-hidden />
            {t.latestOrders}
          </h2>
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-1 text-sm font-extrabold text-primary hover:underline"
          >
            {t.viewAllOrders}
            <Arrow className="size-4" aria-hidden />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-border text-start text-xs text-muted-foreground">
                <th className="pb-2 pe-3 text-start font-extrabold">#</th>
                <th className="pb-2 pe-3 text-start font-extrabold">{dict.admin.orders.customer}</th>
                <th className="pb-2 pe-3 text-start font-extrabold">{dict.admin.orders.date}</th>
                <th className="pb-2 pe-3 text-start font-extrabold">{dict.admin.orders.total}</th>
                <th className="pb-2 text-start font-extrabold">{dict.admin.orders.changeStatus}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {latest.map((o) => (
                <tr key={o.id} className="transition-colors hover:bg-muted/50">
                  <td className="py-2.5 pe-3">
                    <Link
                      to={`/admin/orders/${o.id}`}
                      className="font-num font-extrabold text-primary hover:underline"
                    >
                      {o.orderNumber}
                    </Link>
                  </td>
                  <td className="py-2.5 pe-3 font-bold">{o.shippingAddress.fullName}</td>
                  <td className="font-num py-2.5 pe-3 text-muted-foreground">
                    {o.createdAt.slice(0, 10)}
                  </td>
                  <td className="font-num py-2.5 pe-3 font-bold">{egp(o.total)}</td>
                  <td className="py-2.5">
                    <OrderStatusBadge status={o.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
