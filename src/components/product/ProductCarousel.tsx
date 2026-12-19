import { useRef } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { useLanguage } from "@/context/LanguageContext"
import { cn } from "@/lib/utils"
import { ProductCard } from "./ProductCard"
import type { Product } from "@/types/product"

/**
 * Horizontal snap-scroll rail of product cards with arrow controls.
 * Arrows flip in RTL; scroll amount is direction-aware.
 */
export function ProductCarousel({ products }: { products: Product[] }) {
  const { isRTL } = useLanguage()
  const trackRef = useRef<HTMLDivElement>(null)

  const scroll = (dir: 1 | -1) => {
    const el = trackRef.current
    if (!el) return
    const amount = el.clientWidth * 0.8
    // In RTL the scroll axis is inverted in most browsers.
    el.scrollBy({ left: (isRTL ? -1 : 1) * dir * amount, behavior: "smooth" })
  }

  const arrowBtn =
    "flex size-10 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-soft transition-colors duration-150 hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"

  return (
    <div className="relative">
      <div
        ref={trackRef}
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 pb-2 pt-1 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8"
      >
        {products.map((p) => (
          <div
            key={p.id}
            className="w-[240px] shrink-0 snap-start sm:w-[264px]"
          >
            <ProductCard product={p} />
          </div>
        ))}
      </div>

      <div className="pointer-events-none absolute -top-16 end-0 hidden gap-2 sm:flex">
        <button
          type="button"
          aria-label="prev"
          className={cn(arrowBtn, "pointer-events-auto")}
          onClick={() => scroll(-1)}
        >
          {isRTL ? <ChevronRight className="size-5" /> : <ChevronLeft className="size-5" />}
        </button>
        <button
          type="button"
          aria-label="next"
          className={cn(arrowBtn, "pointer-events-auto")}
          onClick={() => scroll(1)}
        >
          {isRTL ? <ChevronLeft className="size-5" /> : <ChevronRight className="size-5" />}
        </button>
      </div>
    </div>
  )
}
