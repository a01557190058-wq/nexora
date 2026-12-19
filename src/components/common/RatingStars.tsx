import { Star } from "lucide-react"

/** Five-star display with fractional fill (e.g. 4.6 → 4 full + partial). */
export function RatingStars({
  rating,
  className = "size-4",
  showValue = false,
}: {
  rating: number
  className?: string
  showValue?: boolean
}) {
  const pct = Math.min(100, Math.max(0, (rating / 5) * 100))
  return (
    <span
      className="inline-flex items-center gap-1.5"
      role="img"
      aria-label={`${rating.toFixed(1)} / 5`}
    >
      <span className="relative inline-flex" aria-hidden="true">
        <span className="flex gap-0.5 text-border">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} className={`${className} fill-current`} strokeWidth={0} />
          ))}
        </span>
        <span
          className="absolute inset-y-0 start-0 flex gap-0.5 overflow-hidden text-accent"
          style={{ width: `${pct}%` }}
        >
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} className={`${className} shrink-0 fill-current`} strokeWidth={0} />
          ))}
        </span>
      </span>
      {showValue && (
        <span className="font-num text-sm font-bold text-foreground">
          {rating.toFixed(1)}
        </span>
      )}
    </span>
  )
}
