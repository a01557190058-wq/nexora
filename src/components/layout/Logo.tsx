import { Link } from "react-router-dom"

import { cn } from "@/lib/utils"

/** NEXORA wordmark: rounded primary tile + Latin wordmark + amber dot. */
export function Logo({ className }: { className?: string }) {
  return (
    <Link
      to="/"
      aria-label="NEXORA"
      className={cn(
        "flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="flex size-9 items-center justify-center rounded-xl bg-primary font-num text-lg font-extrabold tracking-tight text-primary-foreground shadow-soft sm:size-10"
      >
        N
      </span>
      <span className="flex flex-col leading-none">
        <span dir="ltr" className="font-num text-base font-extrabold tracking-[0.1em] text-foreground sm:text-xl sm:tracking-[0.18em]">
          NEXORA
          <span className="text-accent">.</span>
        </span>
      </span>
    </Link>
  )
}
