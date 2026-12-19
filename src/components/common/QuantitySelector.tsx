import { Minus, Plus } from "lucide-react"

import { cn } from "@/lib/utils"

/** Accessible quantity stepper used on product page & cart. */
export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 99,
  label,
  size = "md",
}: {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  label: string
  size?: "sm" | "md" | "lg"
}) {
  const btn =
    "flex items-center justify-center rounded-md text-foreground transition-colors duration-150 hover:bg-muted disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
  const dims =
    size === "sm"
      ? "size-7 [&_svg]:size-3.5"
      : size === "lg"
        ? "size-11 [&_svg]:size-5"
        : "size-9 [&_svg]:size-4"

  return (
    <div
      className={cn(
        "inline-flex items-center gap-0.5 rounded-xl border border-border bg-background p-1 shadow-soft",
        size === "lg" && "rounded-xl",
      )}
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        aria-label="−"
        className={cn(btn, dims)}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        <Minus aria-hidden />
      </button>
      <span
        className={cn(
          "font-num min-w-8 text-center font-extrabold",
          size === "lg" ? "text-base" : "text-sm",
        )}
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        aria-label="+"
        className={cn(btn, dims)}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
      >
        <Plus aria-hidden />
      </button>
    </div>
  )
}
