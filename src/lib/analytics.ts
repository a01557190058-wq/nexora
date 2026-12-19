/**
 * GA4 + Meta Pixel integration (environment-driven, no-op when unset).
 *
 * Set in .env.local:
 *   VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX
 *   VITE_META_PIXEL_ID=1234567890
 *
 * E-commerce events: view_item (product page), add_to_cart (CartContext),
 * begin_checkout (checkout mount), purchase (order success — fired once).
 */

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
    fbq?: (...args: unknown[]) => void
    dataLayer?: unknown[]
  }
}

const GA_ID = (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined) ?? ""
const PIXEL_ID = (import.meta.env.VITE_META_PIXEL_ID as string | undefined) ?? ""

export const isAnalyticsEnabled = Boolean(GA_ID) || Boolean(PIXEL_ID)

let initialized = false

export function initAnalytics() {
  if (initialized || typeof window === "undefined") return
  initialized = true

  if (GA_ID) {
    window.dataLayer = window.dataLayer ?? []
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args)
    }
    window.gtag("js", new Date())
    // Manual pageviews: RoutedPages sends page_view on route change.
    window.gtag("config", GA_ID, { send_page_view: false })

    const script = document.createElement("script")
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`
    document.head.appendChild(script)
  }

  if (PIXEL_ID) {
    const w = window as unknown as { fbq: (...a: unknown[]) => void }
    w.fbq =
      w.fbq ??
      ((...args: unknown[]) => {
        ;(w.fbq as unknown as { q?: unknown[][] }).q =
          (w.fbq as unknown as { q?: unknown[][] }).q ?? []
        ;(w.fbq as unknown as { q: unknown[][] }).q.push(args)
      })
    w.fbq("init", PIXEL_ID)
    const script = document.createElement("script")
    script.async = true
    script.src = "https://connect.facebook.net/en_US/fbevents.js"
    document.head.appendChild(script)
    // Noscript pixel for completeness (invisible 1x1).
    const noscript = document.createElement("noscript")
    noscript.innerHTML = `<img height="1" width="1" style="display:none" alt="" src="https://www.facebook.com/tr?id=${PIXEL_ID}&ev=PageView&noscript=1">`
    document.head.appendChild(noscript)
  }
}

export function trackPageView(path: string) {
  if (!initialized) return
  if (window.gtag) {
    window.gtag("event", "page_view", {
      page_path: path,
      page_location: window.location.href,
    })
  }
  if (window.fbq) window.fbq("track", "PageView")
}

export type AnalyticsItem = {
  item_id: string
  item_name: string
  price?: number
  quantity?: number
}

function gaEvent(name: string, params: Record<string, unknown>) {
  window.gtag?.("event", name, params)
}

function pixelEvent(name: string, params: Record<string, unknown>) {
  window.fbq?.("track", name, params)
}

export function trackViewItem(item: AnalyticsItem) {
  if (!initialized) return
  gaEvent("view_item", { currency: "EGP", value: item.price ?? 0, items: [item] })
  pixelEvent("ViewContent", {
    content_ids: [item.item_id],
    content_type: "product",
    value: item.price ?? 0,
    currency: "EGP",
  })
}

export function trackAddToCart(item: AnalyticsItem) {
  if (!initialized) return
  gaEvent("add_to_cart", { currency: "EGP", value: item.price ?? 0, items: [item] })
  pixelEvent("AddToCart", {
    content_ids: [item.item_id],
    content_type: "product",
    value: item.price ?? 0,
    currency: "EGP",
  })
}

export function trackBeginCheckout(items: AnalyticsItem[], value: number) {
  if (!initialized) return
  gaEvent("begin_checkout", { currency: "EGP", value, items })
  pixelEvent("InitiateCheckout", { value, currency: "EGP", num_items: items.length })
}

export function trackPurchase(order: {
  id: string
  orderNumber: string
  total: number
  items: AnalyticsItem[]
}) {
  if (!initialized) return
  gaEvent("purchase", {
    transaction_id: order.orderNumber,
    currency: "EGP",
    value: order.total,
    items: order.items,
  })
  pixelEvent("Purchase", {
    value: order.total,
    currency: "EGP",
    content_ids: order.items.map((i) => i.item_id),
    content_type: "product",
  })
}
