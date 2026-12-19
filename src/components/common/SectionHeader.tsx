import { Link } from "react-router-dom"
import { ArrowLeft, ArrowRight } from "lucide-react"

import { useLanguage } from "@/context/LanguageContext"

/** Section title block with optional "view all" link (arrow flips in RTL). */
export function SectionHeader({
  title,
  body,
  viewAllTo,
}: {
  title: string
  body?: string
  viewAllTo?: string
}) {
  const { dict, isRTL } = useLanguage()
  const Arrow = isRTL ? ArrowLeft : ArrowRight

  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3 sm:mb-8">
      <div className="max-w-xl">
        <h2 className="text-2xl font-black tracking-tight sm:text-3xl">{title}</h2>
        {body && <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">{body}</p>}
      </div>
      {viewAllTo && (
        <Link
          to={viewAllTo}
          className="group inline-flex items-center gap-1.5 rounded-lg text-sm font-extrabold text-primary transition-colors hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {dict.common.viewAll}
          <Arrow
            className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
            aria-hidden
          />
        </Link>
      )}
    </div>
  )
}
