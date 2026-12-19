import { useCallback, useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { Search } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLanguage } from "@/context/LanguageContext"
import {
  bulkUpdateOrderStatus,
  fetchAdminOrders,
  type AdminOrderFilters,
} from "@/services/adminService"
import type { PlacedOrder } from "@/services/orderService"
import { AdminErrorState, AdminPageTitle, OrderStatusBadge, TableSkeleton } from "./shared"
import { cn } from "@/lib/utils"

const STATUSES = [
  "pending",
  "pending_payment",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
] as const

export function OrdersPage() {
  const { dict, egp } = useLanguage()
  const t = dict.admin.orders

  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [fromDate, setFromDate] = useState("")
  const [toDate, setToDate] = useState("")
  const [orders, setOrders] = useState<PlacedOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [bulkStatus, setBulkStatus] = useState<string>("confirmed")
  const debounce = useRef<number | undefined>(undefined)

  const load = useCallback(async () => {
    setLoading(true)
    setError(false)
    try {
      const filters: AdminOrderFilters = { search, status, fromDate, toDate }
      setOrders(await fetchAdminOrders(filters))
    } catch (err) {
      console.error("[NEXORA] Orders load failed:", err)
      setError(true)
    } finally {
      setLoading(false)
    }
  }, [search, status, fromDate, toDate])

  useEffect(() => {
    window.clearTimeout(debounce.current)
    debounce.current = window.setTimeout(() => {
      void load()
    }, 300)
    return () => window.clearTimeout(debounce.current)
  }, [load])

  const toggleOne = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleAll = () => {
    setSelected((prev) =>
      prev.size === orders.length ? new Set() : new Set(orders.map((o) => o.id)),
    )
  }

  const applyBulk = async () => {
    if (!selected.size) return
    try {
      await bulkUpdateOrderStatus([...selected], bulkStatus)
      toast.success(`${dict.admin.saved} (${selected.size} ${t.selected})`)
      setSelected(new Set())
      await load()
    } catch {
      toast.error(dict.admin.loadError)
    }
  }

  const selectCls =
    "h-10 w-full cursor-pointer rounded-lg border border-input bg-background px-3 text-sm font-bold shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-auto"

  return (
    <>
      <AdminPageTitle title={t.title} />

      {/* Filters */}
      <div className="mb-4 grid gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft md:grid-cols-[1fr_180px_160px_160px]">
        <div className="relative">
          <label htmlFor="admin-order-search" className="sr-only">
            {t.searchPlaceholder}
          </label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute start-3 top-1/2 size-4.5 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            id="admin-order-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="h-10 rounded-lg ps-10 shadow-none"
          />
        </div>
        <div>
          <label htmlFor="admin-order-status" className="sr-only">
            {t.allStatuses}
          </label>
          <select
            id="admin-order-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={selectCls}
          >
            <option value="all">{t.allStatuses}</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {(dict.admin.orderStatus as Record<string, string>)[s]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="admin-order-from" className="mb-1 block text-xs">
            {t.fromDate}
          </Label>
          <Input
            id="admin-order-from"
            type="date"
            dir="ltr"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="h-10 rounded-lg shadow-none"
          />
        </div>
        <div>
          <Label htmlFor="admin-order-to" className="mb-1 block text-xs">
            {t.toDate}
          </Label>
          <Input
            id="admin-order-to"
            type="date"
            dir="ltr"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="h-10 rounded-lg shadow-none"
          />
        </div>
      </div>

      {/* Bulk actions bar */}
      {selected.size > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3">
          <span className="text-sm font-extrabold">
            <span className="font-num">{selected.size}</span> {t.selected}
          </span>
          <select
            aria-label={t.bulkStatus}
            value={bulkStatus}
            onChange={(e) => setBulkStatus(e.target.value)}
            className={cn(selectCls, "h-9 bg-background")}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {(dict.admin.orderStatus as Record<string, string>)[s]}
              </option>
            ))}
          </select>
          <Button size="sm" onClick={() => void applyBulk()}>
            {t.applyBulk}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>
            {dict.admin.cancel}
          </Button>
        </div>
      )}

      {error ? (
        <AdminErrorState onRetry={() => void load()} />
      ) : loading ? (
        <TableSkeleton rows={8} />
      ) : orders.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center text-sm font-bold text-muted-foreground">
          {t.noOrders}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-soft">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/60 text-xs text-muted-foreground">
                <th className="p-3">
                  <Checkbox
                    aria-label={t.selected}
                    checked={selected.size === orders.length && orders.length > 0}
                    onCheckedChange={toggleAll}
                  />
                </th>
                <th className="p-3 text-start font-extrabold">#</th>
                <th className="p-3 text-start font-extrabold">{t.customer}</th>
                <th className="p-3 text-start font-extrabold">{t.date}</th>
                <th className="p-3 text-start font-extrabold">{dict.checkout.paymentSummary}</th>
                <th className="p-3 text-start font-extrabold">{t.total}</th>
                <th className="p-3 text-start font-extrabold">{t.changeStatus}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {orders.map((o) => (
                <tr key={o.id} className="transition-colors hover:bg-muted/50">
                  <td className="p-3">
                    <Checkbox
                      aria-label={o.orderNumber}
                      checked={selected.has(o.id)}
                      onCheckedChange={() => toggleOne(o.id)}
                    />
                  </td>
                  <td className="p-3">
                    <Link
                      to={`/admin/orders/${o.id}`}
                      className="font-num font-extrabold text-primary hover:underline"
                    >
                      {o.orderNumber}
                    </Link>
                  </td>
                  <td className="p-3">
                    <span className="block font-bold">{o.shippingAddress.fullName}</span>
                    <span className="font-num block text-xs text-muted-foreground" dir="ltr">
                      {o.email}
                    </span>
                  </td>
                  <td className="font-num p-3 text-muted-foreground">{o.createdAt.slice(0, 10)}</td>
                  <td className="p-3 font-bold">
                    {o.paymentMethod === "cod" ? dict.checkout.cod : dict.checkout.online}
                  </td>
                  <td className="font-num p-3 font-extrabold">{egp(o.total)}</td>
                  <td className="p-3">
                    <OrderStatusBadge status={o.status} />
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
