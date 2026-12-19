import { useState, type ReactNode } from "react"
import { CloudOff, RefreshCw } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useLanguage } from "@/context/LanguageContext"
import { cn } from "@/lib/utils"

/** Order-status badge using the admin Arabic labels. */
export function OrderStatusBadge({ status }: { status: string }) {
  const { dict } = useLanguage()
  const labels = dict.admin.orderStatus as Record<string, string>
  const variants: Record<string, "default" | "accent" | "secondary" | "success" | "destructive" | "outline"> = {
    pending: "accent",
    pending_payment: "outline",
    confirmed: "secondary",
    shipped: "default",
    delivered: "success",
    cancelled: "destructive",
    returned: "destructive",
  }
  return <Badge variant={variants[status] ?? "secondary"}>{labels[status] ?? status}</Badge>
}

/** Small switch used for active/inactive toggles in admin tables. */
export function ActiveSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (next: boolean) => void
  label: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        checked ? "bg-primary" : "bg-secondary",
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 size-5 rounded-full bg-white shadow transition-all duration-200",
          checked ? "start-[22px]" : "start-0.5",
        )}
      />
    </button>
  )
}

/** Two-step delete button (click once to arm, again to confirm). */
export function ConfirmDeleteButton({
  onConfirm,
  label,
}: {
  onConfirm: () => void | Promise<void>
  label: string
}) {
  const { dict } = useLanguage()
  const [armed, setArmed] = useState(false)
  return (
    <Button
      type="button"
      variant={armed ? "destructive" : "ghost"}
      size="sm"
      onClick={async () => {
        if (!armed) {
          setArmed(true)
          window.setTimeout(() => setArmed(false), 3000)
          return
        }
        setArmed(false)
        await onConfirm()
      }}
    >
      {armed ? dict.admin.confirmDelete : label}
    </Button>
  )
}

export function AdminPageTitle({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle?: string
  children?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-black tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {children}
    </div>
  )
}

export function AdminErrorState({ onRetry }: { onRetry: () => void }) {
  const { dict } = useLanguage()
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive-soft px-6 py-12 text-center"
    >
      <CloudOff className="size-8 text-destructive" aria-hidden />
      <p className="font-extrabold text-destructive dark:text-red-200">
        {dict.admin.loadError}
      </p>
      <Button variant="outline" size="sm" className="bg-background" onClick={onRetry}>
        <RefreshCw aria-hidden />
        {dict.catalogError.retry}
      </Button>
    </div>
  )
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-2" aria-busy="true">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-12 w-full rounded-xl" />
      ))}
    </div>
  )
}

export function StatCard({
  icon,
  label,
  value,
  sub,
  danger = false,
}: {
  icon: ReactNode
  label: string
  value: string
  sub?: string
  danger?: boolean
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-soft sm:p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-extrabold uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <span
          className={cn(
            "flex size-9 items-center justify-center rounded-lg",
            danger
              ? "bg-destructive-soft text-destructive"
              : "bg-primary/10 text-primary dark:bg-primary/20",
          )}
        >
          {icon}
        </span>
      </div>
      <p className="font-num mt-2 text-2xl font-black tracking-tight sm:text-3xl">{value}</p>
      {sub && <p className="mt-1 text-xs font-semibold text-muted-foreground">{sub}</p>}
    </div>
  )
}

export const adminInputCls =
  "h-10 rounded-lg text-sm shadow-none"
export const adminCardCls =
  "rounded-2xl border border-border bg-card shadow-soft"
