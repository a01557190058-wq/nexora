import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Cookie, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useLanguage } from "@/context/LanguageContext"

/**
 * Floating WhatsApp button (number from VITE_WHATSAPP_NUMBER, with a
 * placeholder default) — sits above the mobile sticky buy bar.
 */
function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.83 9.83 0 0 0 12.04 2Zm.01 18.13h-.01c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.26 8.26 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24a8.2 8.2 0 0 1 5.83 2.42 8.2 8.2 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.23 8.24Zm4.52-6.17c-.25-.12-1.47-.72-1.7-.81-.23-.08-.4-.12-.56.13-.17.24-.64.8-.78.97-.15.16-.29.18-.54.06-.25-.13-1.05-.39-2-1.23-.73-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.51.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.13-.57-1.38-.78-1.88-.2-.49-.41-.43-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.47-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.28Z" />
    </svg>
  )
}

export function WhatsAppButton() {
  const { dict, locale } = useLanguage()
  const number = (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) ?? "201012345678"
  const message =
    locale === "ar"
      ? "مرحبًا، لدي استفسار عن منتج في متجر NEXORA"
      : "Hi, I have a question about a product at NEXORA"
  const href = `https://wa.me/${number.replace(/[^\d]/g, "")}?text=${encodeURIComponent(message)}`

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={dict.common.whatsapp}
      title={dict.common.whatsapp}
      className="fixed bottom-24 start-4 z-40 flex size-14 items-center justify-center rounded-full bg-[#25d366] text-white shadow-lift transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25d366] focus-visible:ring-offset-2 lg:bottom-6"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  )
}

/** Cookie consent banner — choice persisted in localStorage. */
export function CookieConsent() {
  const { dict } = useLanguage()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    try {
      if (!localStorage.getItem("nexora-cookie-consent")) {
        const t = window.setTimeout(() => setVisible(true), 600)
        return () => window.clearTimeout(t)
      }
    } catch {
      /* storage unavailable — stay hidden */
    }
  }, [])

  const choose = (value: "all" | "essential") => {
    try {
      localStorage.setItem("nexora-cookie-consent", value)
    } catch {
      /* storage unavailable */
    }
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div
      role="dialog"
      aria-label={dict.cookie.title}
      className="fixed inset-x-4 bottom-4 z-[70] mx-auto max-w-xl animate-in slide-in-from-bottom-4 fade-in-0 duration-300 lg:bottom-6"
    >
      <div className="rounded-2xl border border-border bg-card p-4 shadow-lift sm:p-5">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary dark:bg-primary/20">
            <Cookie className="size-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-extrabold">{dict.cookie.title}</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              {dict.cookie.text}{" "}
              <Link
                to="/privacy"
                className="font-extrabold text-primary underline-offset-4 hover:underline"
              >
                {dict.cookie.privacyLink}
              </Link>
            </p>
          </div>
          <button
            type="button"
            aria-label={dict.a11y.close}
            onClick={() => choose("essential")}
            className="flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
        <div className="mt-3.5 flex gap-2">
          <Button
            size="sm"
            className="flex-1 rounded-lg"
            onClick={() => choose("all")}
          >
            {dict.cookie.acceptAll}
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="flex-1 rounded-lg"
            onClick={() => choose("essential")}
          >
            {dict.cookie.essentialOnly}
          </Button>
        </div>
      </div>
    </div>
  )
}

export function FloatingActions() {
  return (
    <>
      <WhatsAppButton />
      <CookieConsent />
    </>
  )
}
