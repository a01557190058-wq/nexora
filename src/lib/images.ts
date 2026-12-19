/**
 * Responsive image helpers for Unsplash URLs.
 * `auto=format` negotiates WebP/AVIF where supported; we generate a
 * width-based srcset so browsers pick the smallest adequate image,
 * and width/height attributes (set by callers) prevent layout shift.
 */

export function withWidth(url: string, width: number): string {
  if (!url.includes("images.unsplash.com")) return url
  if (/[?&]w=\d+/.test(url)) return url.replace(/([?&]w=)\d+/, `$1${width}`)
  const sep = url.includes("?") ? "&" : "?"
  return `${url}${sep}w=${width}`
}

export function unsplashSrcset(url: string, widths = [400, 800, 1200]): string | undefined {
  if (!url.includes("images.unsplash.com")) return undefined
  return widths.map((w) => `${withWidth(url, w)} ${w}w`).join(", ")
}

export const PRODUCT_CARD_SIZES = "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 400px"
export const HERO_SIZES = "(max-width: 1024px) 100vw, 600px"
export const GALLERY_SIZES = "(max-width: 1024px) 100vw, 640px"
