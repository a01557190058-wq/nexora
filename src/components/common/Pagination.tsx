import { ChevronLeft, ChevronRight } from "lucide-react"

import { useLanguage } from "@/context/LanguageContext"
import { cn } from "@/lib/utils"

/** Page-number pagination with RTL-aware prev/next arrows. */
export function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number
  totalPages: number
  onChange: (page: number) => void
}) {
  const { dict, isRTL } = useLanguage()
  if (totalPages <= 1) return null

  const PrevIcon = isRTL ? ChevronRight : ChevronLeft
  const NextIcon = isRTL ? ChevronLeft : ChevronRight

  const btn =
    "flex h-10 min-w-10 items-center justify-center rounded-lg border border-border bg-card px-2 text-sm font-bold shadow-soft transition-colors duration-150 hover:border-primary hover:text-primary disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"

  return (
    <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-2">
      <button
        type="button"
        className={btn}
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        aria-label={dict.shop.prevPage}
      >
        <PrevIcon className="size-4.5" aria-hidden />
        <span className="hidden px-1 sm:inline">{dict.shop.prevPage}</span>
      </button>

      {Array.from({ length: totalPages }).map((_, i) => {
        const p = i + 1
        return (
          <button
            key={p}
            type="button"
            aria-current={p === page ? "page" : undefined}
            aria-label={`${dict.shop.page} ${p}`}
            onClick={() => onChange(p)}
            className={cn(
              btn,
              "font-num",
              p === page &&
                "border-primary bg-primary text-primary-foreground hover:text-primary-foreground",
            )}
          >
            {p}
          </button>
        )
      })}

      <button
        type="button"
        className={btn}
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        aria-label={dict.shop.nextPage}
      >
        <span className="hidden px-1 sm:inline">{dict.shop.nextPage}</span>
        <NextIcon className="size-4.5" aria-hidden />
      </button>
    </nav>
  )
}
