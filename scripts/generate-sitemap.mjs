/**
 * Generates public/sitemap.xml from the catalogue (products + categories)
 * plus static routes, with hreflang alternates (ar/en/x-default).
 * Usage: node scripts/generate-sitemap.mjs
 * Re-run after editing src/data/catalog.ts; deploy ships public/sitemap.xml.
 */
import { writeFileSync } from "node:fs"
import { CATEGORIES, PRODUCTS } from "../src/data/catalog.ts"

const SITE_URL = (process.env.VITE_SITE_URL ?? "https://nexora.eg").replace(/\/$/, "")
const today = new Date().toISOString().slice(0, 10)

const esc = (v) =>
  String(v).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")

function entry(path, { priority = 0.7, changefreq = "weekly", lastmod = today } = {}) {
  const url = `${SITE_URL}${path}`
  const sep = path.includes("?") ? "&" : "?"
  return `  <url>
    <loc>${esc(url)}</loc>
    <xhtml:link rel="alternate" hreflang="ar" href="${esc(`${url}${sep}lang=ar`)}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${esc(`${url}${sep}lang=en`)}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(`${url}${sep}lang=ar`)}"/>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`
}

const urls = [
  entry("/", { priority: 1.0, changefreq: "daily" }),
  entry("/shop", { priority: 0.9, changefreq: "daily" }),
  ...CATEGORIES.map((c) => entry(`/category/${c.slug}`, { priority: 0.8 })),
  ...PRODUCTS.filter((p) => p.isActive !== false).map((p) =>
    entry(`/product/${p.slug}`, {
      priority: 0.8,
      lastmod: (p.createdAt ?? today).slice(0, 10),
    }),
  ),
  entry("/about", { priority: 0.6, changefreq: "monthly" }),
  entry("/contact", { priority: 0.6, changefreq: "monthly" }),
  entry("/faq", { priority: 0.7, changefreq: "monthly" }),
  entry("/shipping", { priority: 0.5, changefreq: "monthly" }),
  entry("/returns", { priority: 0.5, changefreq: "monthly" }),
  entry("/privacy", { priority: 0.4, changefreq: "yearly" }),
  entry("/terms", { priority: 0.4, changefreq: "yearly" }),
]

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`

writeFileSync("public/sitemap.xml", xml)
console.log(`Wrote public/sitemap.xml with ${urls.length} URLs for ${SITE_URL}`)
