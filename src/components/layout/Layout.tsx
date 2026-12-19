import { Suspense, useEffect } from "react"
import { Outlet } from "react-router-dom"
import { Toaster } from "sonner"
import { Helmet } from "react-helmet-async"

import { FloatingActions } from "@/components/common/FloatingActions"
import { useLanguage } from "@/context/LanguageContext"
import { useStoreSettings } from "@/context/StoreSettingsContext"
import { prefetchRoute } from "@/lib/lazyPages"
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo"
import { Skeleton } from "@/components/ui/skeleton"
import { CartDrawer } from "./CartDrawer"
import { Footer } from "./Footer"
import { Header } from "./Header"

function PageFallback() {
  return (
    <div className="container-nexora py-10" aria-busy="true" aria-label="loading">
      <Skeleton className="h-10 w-64 rounded-xl" />
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="aspect-[4/3] rounded-2xl" />
        ))}
      </div>
    </div>
  )
}

/**
 * Global layout: sticky header + page outlet + footer.
 * Rendered once around every storefront route (see App.tsx).
 * Also warms route chunks on link hover/focus for instant navigation.
 */
export function Layout() {
  const { dict, isRTL } = useLanguage()
  const { settings } = useStoreSettings()

  useEffect(() => {
    const warm = (e: Event) => {
      const target = e.target as HTMLElement | null
      const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null
      if (!anchor) return
      try {
        const url = new URL(anchor.href, window.location.origin)
        if (url.origin === window.location.origin) prefetchRoute(url.pathname)
      } catch {
        /* ignore malformed hrefs */
      }
    }
    document.addEventListener("mouseover", warm, { passive: true })
    document.addEventListener("focusin", warm)
    return () => {
      document.removeEventListener("mouseover", warm)
      document.removeEventListener("focusin", warm)
    }
  }, [])

  return (
    <div className="flex min-h-dvh flex-col">
      <Helmet>
        <script type="application/ld+json">
          {JSON.stringify(
            organizationJsonLd({
              nameAr: settings.nameAr,
              nameEn: settings.nameEn,
              logoUrl: settings.logoUrl,
              contactEmail: settings.contactEmail,
              contactPhone: settings.contactPhone,
              addressAr: settings.addressAr,
              sameAs: [
                settings.socialFacebook,
                settings.socialInstagram,
                settings.socialX,
                settings.socialYoutube,
                settings.socialTiktok,
              ].filter(Boolean),
            }),
          )}
        </script>
        <script type="application/ld+json">{JSON.stringify(websiteJsonLd())}</script>
      </Helmet>

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-primary-foreground"
      >
        {dict.a11y.skipToContent}
      </a>

      <Header />

      <main id="main-content" className="flex-1">
        <Suspense fallback={<PageFallback />}>
          <Outlet />
        </Suspense>
      </main>

      <Footer />
      <CartDrawer />
      <FloatingActions />

      <Toaster
        position="top-center"
        richColors
        dir={isRTL ? "rtl" : "ltr"}
        toastOptions={{
          className: "font-sans shadow-lift",
        }}
      />
    </div>
  )
}
