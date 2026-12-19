import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"

import { dictionaries, DEFAULT_LOCALE, type Dictionary, type Locale } from "@/i18n"
import { formatEGP } from "@/lib/format"

const STORAGE_KEY = "nexora-lang"

type LanguageContextValue = {
  locale: Locale
  dict: Dictionary
  isRTL: boolean
  setLocale: (locale: Locale) => void
  toggleLocale: () => void
  /** Format a number as EGP for the active locale, e.g. "1,250 ج.م" */
  egp: (amount: number) => string
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

function initialLocale(): Locale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === "ar" || saved === "en") return saved
  } catch {
    /* storage unavailable */
  }
  return DEFAULT_LOCALE
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale)

  useEffect(() => {
    const root = document.documentElement
    root.lang = locale
    root.dir = locale === "ar" ? "rtl" : "ltr"
    document.title =
      locale === "ar" ? "NEXORA | نكسورا — متجرك الإلكتروني" : "NEXORA — Online Store"
    try {
      localStorage.setItem(STORAGE_KEY, locale)
    } catch {
      /* storage unavailable */
    }
  }, [locale])

  const setLocale = useCallback((next: Locale) => setLocaleState(next), [])
  const toggleLocale = useCallback(
    () => setLocaleState((prev) => (prev === "ar" ? "en" : "ar")),
    [],
  )

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      dict: dictionaries[locale],
      isRTL: locale === "ar",
      setLocale,
      toggleLocale,
      egp: (amount) => formatEGP(amount, locale),
    }),
    [locale, setLocale, toggleLocale],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error("useLanguage must be used inside <LanguageProvider>")
  return ctx
}
