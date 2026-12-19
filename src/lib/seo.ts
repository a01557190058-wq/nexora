import type { Locale } from "@/i18n"
import type { Category, Product } from "@/types/product"
import { localized } from "@/types/product"
import { formatEGP } from "@/lib/format"

/** Absolute site origin (no trailing slash). Override via VITE_SITE_URL. */
export const SITE_URL: string = (
  (import.meta.env.VITE_SITE_URL as string | undefined) ?? "https://nexora.eg"
).replace(/\/$/, "")

export const DEFAULT_OG_IMAGE =
  "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&h=630&q=80"

export function canonicalUrl(path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`
  return `${SITE_URL}${clean}`
}

export function ogLocale(locale: Locale): string {
  return locale === "ar" ? "ar_EG" : "en_US"
}

/** Trim a product description into a meta-description sized snippet. */
export function metaSnippet(text: string, max = 155): string {
  const clean = text.replace(/\s+/g, " ").trim()
  if (clean.length <= max) return clean
  return `${clean.slice(0, max - 1).trimEnd()}…`
}

type Crumb = { name: string; path: string }

export function breadcrumbJsonLd(items: Crumb[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: canonicalUrl(item.path),
    })),
  }
}

export function productJsonLd(
  product: Product,
  locale: Locale,
  categoryName?: string,
): Record<string, unknown> {
  const availability =
    product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: localized(product.name, locale),
    description: localized(product.description, locale),
    image: product.images?.length ? product.images : [product.image],
    ...(product.brand ? { brand: { "@type": "Brand", name: product.brand } } : {}),
    ...(categoryName ? { category: categoryName } : {}),
    sku: product.id,
    offers: {
      "@type": "Offer",
      url: canonicalUrl(`/product/${product.slug}`),
      priceCurrency: "EGP",
      price: product.price,
      availability,
      itemCondition: "https://schema.org/NewCondition",
    },
    ...(product.rating > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating.toFixed(1),
            reviewCount: product.reviewsCount,
          },
        }
      : {}),
  }
}

export function categoryJsonLd(
  category: Category,
  locale: Locale,
  itemCount: number,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: localized(category.name, locale),
    description: localized(category.description, locale),
    url: canonicalUrl(`/category/${category.slug}`),
    numberOfItems: itemCount,
  }
}

export function faqJsonLd(
  items: { question: Record<Locale, string>; answer: Record<Locale, string> }[],
  locale: Locale,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question[locale],
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer[locale],
      },
    })),
  }
}

export type OrganizationInfo = {
  nameAr: string
  nameEn: string
  logoUrl: string
  contactEmail: string
  contactPhone: string
  addressAr: string
  sameAs: string[]
}

export function organizationJsonLd(info: OrganizationInfo): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: info.nameEn || "NEXORA",
    alternateName: info.nameAr || "نكسورا",
    url: SITE_URL,
    ...(info.logoUrl ? { logo: info.logoUrl } : {}),
    email: info.contactEmail,
    telephone: info.contactPhone,
    address: {
      "@type": "PostalAddress",
      addressLocality: info.addressAr,
      addressCountry: "EG",
    },
    ...(info.sameAs.length ? { sameAs: info.sameAs } : {}),
  }
}

export function websiteJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "NEXORA",
    url: SITE_URL,
    inLanguage: "ar-EG",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  }
}

export { formatEGP }
