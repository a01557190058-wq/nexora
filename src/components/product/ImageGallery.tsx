import { useCallback, useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { GALLERY_SIZES, unsplashSrcset } from "@/lib/images"
import { useLanguage } from "@/context/LanguageContext"
import { cn } from "@/lib/utils"

/**
 * Product image gallery: thumbnails, hover-zoom (desktop, follows the
 * cursor), and a fullscreen lightbox with keyboard navigation.
 */
export function ImageGallery({
  images,
  alt,
  discountBadge,
  isNew,
}: {
  images: string[]
  alt: string
  discountBadge?: string
  isNew?: boolean
}) {
  const { dict, isRTL } = useLanguage()
  const [index, setIndex] = useState(0)
  const [zooming, setZooming] = useState(false)
  const [origin, setOrigin] = useState("50% 50%")
  const [lightbox, setLightbox] = useState(false)
  const frameRef = useRef<HTMLDivElement>(null)

  const total = images.length
  const go = useCallback(
    (dir: 1 | -1) => setIndex((i) => (i + dir + total) % total),
    [total],
  )

  useEffect(() => {
    setIndex(0)
  }, [images])

  useEffect(() => {
    if (!lightbox) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false)
      if (e.key === "ArrowRight") go(isRTL ? -1 : 1)
      if (e.key === "ArrowLeft") go(isRTL ? 1 : -1)
    }
    document.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [lightbox, go, isRTL])

  const onMove = (e: React.MouseEvent) => {
    const rect = frameRef.current?.getBoundingClientRect()
    if (!rect) return
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setOrigin(`${x}% ${y}%`)
  }

  if (total === 0) return null

  const navBtn =
    "flex size-10 items-center justify-center rounded-full bg-background/90 text-foreground shadow-soft backdrop-blur transition-colors duration-150 hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"

  return (
    <div>
      {/* Main frame */}
      <div
        ref={frameRef}
        className="group relative aspect-square cursor-zoom-in overflow-hidden rounded-2xl border border-border bg-muted shadow-soft sm:aspect-[4/3] lg:aspect-square"
        onMouseMove={onMove}
        onMouseEnter={() => setZooming(true)}
        onMouseLeave={() => setZooming(false)}
        onClick={() => setLightbox(true)}
        role="button"
        tabIndex={0}
        aria-label={`${alt} — ${dict.common.zoomHint}`}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            setLightbox(true)
          }
        }}
      >
        <img
          key={images[index]}
          src={images[index]}
          srcSet={unsplashSrcset(images[index], [640, 1000, 1600])}
          sizes={GALLERY_SIZES}
          width={1000}
          height={750}
          alt={alt}
          decoding="async"
          className={cn(
            "size-full object-cover transition-transform duration-200",
            zooming && "scale-[1.7]",
          )}
          style={{ transformOrigin: origin }}
        />

        <span className="absolute start-3 top-3 flex flex-col items-start gap-1.5 rtl:items-end">
          {isNew && (
            <Badge variant="success" className="shadow-soft">
              {dict.product.newBadge}
            </Badge>
          )}
          {discountBadge && (
            <Badge variant="accent" className="shadow-soft">
              {discountBadge}
            </Badge>
          )}
        </span>

        <span className="absolute bottom-3 end-3 flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1 text-[11px] font-bold text-white opacity-0 backdrop-blur transition-opacity duration-200 group-hover:opacity-100">
          <Expand className="size-3.5" aria-hidden />
          {dict.common.zoomHint}
        </span>

        {total > 1 && (
          <>
            <button
              type="button"
              aria-label={dict.common.prevImage}
              className={cn(navBtn, "absolute start-3 top-1/2 -translate-y-1/2")}
              onClick={(e) => {
                e.stopPropagation()
                go(-1)
              }}
            >
              {isRTL ? <ChevronRight className="size-5" /> : <ChevronLeft className="size-5" />}
            </button>
            <button
              type="button"
              aria-label={dict.common.nextImage}
              className={cn(navBtn, "absolute end-3 top-1/2 -translate-y-1/2")}
              onClick={(e) => {
                e.stopPropagation()
                go(1)
              }}
            >
              {isRTL ? <ChevronLeft className="size-5" /> : <ChevronRight className="size-5" />}
            </button>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {total > 1 && (
        <div className="mt-3 flex gap-2.5" role="tablist" aria-label={alt}>
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`${dict.common.imageOf} ${i + 1}`}
              onClick={() => setIndex(i)}
              className={cn(
                "size-18 shrink-0 overflow-hidden rounded-xl border-2 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:size-20",
                i === index
                  ? "border-primary shadow-soft"
                  : "border-border opacity-70 hover:opacity-100",
              )}
            >
              <img
                src={src}
                srcSet={unsplashSrcset(src, [160, 320])}
                sizes="80px"
                width={160}
                height={160}
                alt={`${alt} — ${dict.common.imageOf} ${i + 1}`}
                className="size-full object-cover"
                loading="lazy"
                decoding="async"
              />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[80] flex flex-col bg-black/95 animate-in fade-in-0 duration-200"
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          onClick={() => setLightbox(false)}
        >
          <div className="flex items-center justify-between p-4 text-white">
            <span className="font-num text-sm font-bold">
              {index + 1} / {total}
            </span>
            <button
              type="button"
              aria-label={dict.a11y.close}
              className="flex size-10 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              onClick={() => setLightbox(false)}
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>

          <div
            className="relative flex flex-1 items-center justify-center px-4 pb-6"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={images[index]}
              srcSet={unsplashSrcset(images[index], [800, 1200, 1800])}
              sizes="100vw"
              width={1200}
              height={900}
              alt={alt}
              decoding="async"
              className="max-h-full max-w-full rounded-xl object-contain"
            />
            {total > 1 && (
              <>
                <button
                  type="button"
                  aria-label={dict.common.prevImage}
                  className="absolute start-4 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  onClick={() => go(-1)}
                >
                  {isRTL ? <ChevronRight className="size-6" /> : <ChevronLeft className="size-6" />}
                </button>
                <button
                  type="button"
                  aria-label={dict.common.nextImage}
                  className="absolute end-4 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  onClick={() => go(1)}
                >
                  {isRTL ? <ChevronLeft className="size-6" /> : <ChevronRight className="size-6" />}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
