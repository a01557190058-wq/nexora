import type { Locale } from "@/i18n"

/**
 * Format an amount in Egyptian Pounds.
 * Arabic:  "1,250 ج.م"   (Latin digits, grouped thousands)
 * English: "EGP 1,250"
 */
export function formatEGP(amount: number, locale: Locale): string {
  const grouped = new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-latn" : "en-EG", {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  })
    .format(amount)
    // Strip any bidi marks Intl may inject around the number.
    .replace(/[\u061C\u200E\u200F]/g, "")
    .trim()

  return locale === "ar" ? `${grouped} ج.م` : `EGP ${grouped}`
}

/** Percent-off helper for sale badges, clamped to a sane range. */
export function discountPercent(price: number, compareAt?: number | null): number {
  if (!compareAt || compareAt <= price) return 0
  return Math.round(((compareAt - price) / compareAt) * 100)
}
