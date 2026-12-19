import { Headset, RotateCcw, ShieldCheck, Truck } from "lucide-react"

import { useLanguage } from "@/context/LanguageContext"

/** The four trust promises — used on Home and the product page. */
export function TrustBadges({ compact = false }: { compact?: boolean }) {
  const { dict } = useLanguage()
  const t = dict.trust

  const items = [
    { icon: Truck, title: t.fastShipping, body: t.fastShippingBody },
    { icon: ShieldCheck, title: t.securePayment, body: t.securePaymentBody },
    { icon: RotateCcw, title: t.freeReturns, body: t.freeReturnsBody },
    { icon: Headset, title: t.support, body: t.supportBody },
  ]

  return (
    <div
      className={
        compact
          ? "grid grid-cols-2 gap-3"
          : "grid grid-cols-2 gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft sm:gap-4 sm:p-6 lg:grid-cols-4"
      }
    >
      {items.map(({ icon: Icon, title, body }) => (
        <div key={title} className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary dark:bg-primary/20">
            <Icon className="size-5.5" aria-hidden />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-extrabold leading-5">{title}</span>
            <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">
              {body}
            </span>
          </span>
        </div>
      ))}
    </div>
  )
}
