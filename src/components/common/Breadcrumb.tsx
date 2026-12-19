import { Link } from "react-router-dom"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { useLanguage } from "@/context/LanguageContext"
import { cn } from "@/lib/utils"

export type Crumb = { label: string; to?: string }

/** RTL-aware breadcrumb (separator flips with direction). */
export function Breadcrumb({ items }: { items: Crumb[] }) {
  const { isRTL } = useLanguage()
  const Sep = isRTL ? ChevronLeft : ChevronRight

  return (
    <nav aria-label="breadcrumb" className="mb-5">
      <ol className="flex flex-wrap items-center gap-1 text-sm">
        {items.map((item, i) => {
          const last = i === items.length - 1
          return (
            <li key={i} className="flex items-center gap-1">
              {i > 0 && <Sep className="size-3.5 text-muted-foreground/70" aria-hidden />}
              {item.to && !last ? (
                <Link
                  to={item.to}
                  className="font-semibold text-muted-foreground transition-colors duration-150 hover:text-primary"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={last ? "page" : undefined}
                  className={cn("font-bold", last ? "text-foreground" : "text-muted-foreground")}
                >
                  {item.label}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
