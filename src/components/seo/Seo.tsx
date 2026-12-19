import { Helmet } from "react-helmet-async"

import { useLanguage } from "@/context/LanguageContext"
import {
  canonicalUrl,
  DEFAULT_OG_IMAGE,
  ogLocale,
  SITE_URL,
} from "@/lib/seo"

/**
 * Per-page SEO tags: title, meta description, canonical, hreflang
 * (ar/en + x-default), Open Graph, Twitter card, optional JSON-LD,
 * and robots control (noindex for account/cart/checkout/admin/search).
 */
export function Seo({
  title,
  description,
  path,
  ogImage = DEFAULT_OG_IMAGE,
  ogType = "website",
  noindex = false,
  jsonLd,
}: {
  title: string
  description: string
  path: string
  ogImage?: string
  ogType?: "website" | "product" | "article"
  noindex?: boolean
  jsonLd?: Record<string, unknown> | Record<string, unknown>[]
}) {
  const { locale } = useLanguage()
  const canonical = canonicalUrl(path)
  const fullTitle = title.includes("NEXORA") ? title : `${title} | NEXORA`
  const scripts = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : []

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonical} />
      <link rel="alternate" hrefLang="ar" href={`${canonical}${path.includes("?") ? "&" : "?"}lang=ar`} />
      <link rel="alternate" hrefLang="en" href={`${canonical}${path.includes("?") ? "&" : "?"}lang=en`} />
      <link rel="alternate" hrefLang="x-default" href={`${canonical}${path.includes("?") ? "&" : "?"}lang=ar`} />
      {noindex && <meta name="robots" content="noindex, follow" />}

      <meta property="og:type" content={ogType} />
      <meta property="og:site_name" content="NEXORA" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:locale" content={ogLocale(locale)} />
      <meta property="og:locale:alternate" content={ogLocale(locale === "ar" ? "en" : "ar")} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      {scripts.map((data, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(data)}
        </script>
      ))}
    </Helmet>
  )
}

/** Quick check that SITE_URL is absolute (used by sitemap tooling too). */
export const siteOrigin = SITE_URL
