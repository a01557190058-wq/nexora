import { CloudOff, RefreshCw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useLanguage } from "@/context/LanguageContext"

/** Shown when the live Supabase fetch fails and local data is used instead. */
export function DataErrorBanner({
  onRetry,
  message,
}: {
  onRetry: () => void
  message?: string | null
}) {
  const { dict } = useLanguage()
  return (
    <div
      role="alert"
      className="mb-6 flex flex-col items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive-soft p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <CloudOff className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden />
        <div>
          <p className="text-sm font-extrabold text-destructive dark:text-red-200">
            {dict.catalogError.title}
          </p>
          <p className="mt-0.5 text-xs leading-5 text-destructive/80 dark:text-red-300/80">
            {dict.catalogError.body}
            {message && (
              <span className="font-num block" dir="ltr">
                {message}
              </span>
            )}
          </p>
        </div>
      </div>
      <Button
        variant="outline"
        size="sm"
        onClick={onRetry}
        className="shrink-0 border-destructive/30 bg-background"
      >
        <RefreshCw aria-hidden />
        {dict.catalogError.retry}
      </Button>
    </div>
  )
}
