import { CATEGORIES, PRODUCT_BENEFITS, PRODUCTS, withProductBenefits } from "@/data/catalog"
import { ADMIN_KEYS, readJSON } from "@/lib/localStore"
import { getProductReviews } from "@/data/reviews"
import { supabase, isSupabaseConfigured } from "@/lib/supabase"
import type { Category, Product, ProductColor, Review } from "@/types/product"

/**
 * Catalogue data access.
 * - Supabase configured → real queries against `categories`/`products`/`product_reviews`.
 * - Not configured → local placeholder catalogue (same shape) so the
 *   storefront still demos end-to-end. CatalogContext surfaces which
 *   mode is active and any live-fetch error (with retry).
 */

export type CatalogSource = "live" | "local"

export type CatalogResult = {
  products: Product[]
  categories: Category[]
  source: CatalogSource
}

/* ------------------------------------------------------------- row mapping */

type CategoryRow = {
  slug: string
  name_ar: string
  name_en: string
  description_ar: string | null
  description_en: string | null
  image_url: string | null
}

type ProductRow = {
  id: string
  slug: string
  name_ar: string
  name_en: string
  description_ar: string | null
  description_en: string | null
  brand: string | null
  price: number | string
  compare_at_price: number | string | null
  images: string[] | null
  variants: {
    sizes?: string[]
    colors?: { id: string; value: string; name: { ar: string; en: string } }[]
  } | null
  specs: Product["specs"]
  rating: number | string
  reviews_count: number
  sales: number | null
  stock: number
  is_new: boolean
  is_best_seller: boolean
  created_at: string
  category?: { slug: string } | CategoryRow | null
}

function mapProduct(row: ProductRow): Product {
  const images = row.images?.length ? row.images : []
  const colors: ProductColor[] = (row.variants?.colors ?? []).map((c) => ({
    id: c.id,
    value: c.value,
    name: { ar: c.name?.ar ?? c.id, en: c.name?.en ?? c.id },
  }))
  return {
    id: row.id,
    slug: row.slug,
    name: { ar: row.name_ar, en: row.name_en },
    description: {
      ar: row.description_ar ?? "",
      en: row.description_en ?? "",
    },
    brand: row.brand ?? undefined,
    category: row.category?.slug ?? "",
    price: Number(row.price),
    compareAtPrice:
      row.compare_at_price == null ? null : Number(row.compare_at_price),
    image: images[0] ?? "",
    images,
    rating: Number(row.rating),
    reviewsCount: row.reviews_count ?? 0,
    sales: row.sales ?? 0,
    stock: row.stock,
    sizes: row.variants?.sizes,
    colors: colors.length ? colors : undefined,
    specs: row.specs ?? [],
    benefits: PRODUCT_BENEFITS[row.slug],
    isNew: row.is_new,
    isActive: (row as { is_active?: boolean }).is_active ?? true,
    isBestSeller: row.is_best_seller,
    createdAt: row.created_at,
  }
}

function mapCategory(row: CategoryRow): Category {
  return {
    slug: row.slug,
    name: { ar: row.name_ar, en: row.name_en },
    description: {
      ar: row.description_ar ?? "",
      en: row.description_en ?? "",
    },
    image: row.image_url ?? "",
  }
}

/* ------------------------------------------------------------------ queries */

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

export async function fetchCatalog(): Promise<CatalogResult> {
  if (!isSupabaseConfigured || !supabase) {
    // Local mode: brief delay so skeleton states are observable/demoable.
    await sleep(350)
    const localProducts = readJSON<Product[]>(ADMIN_KEYS.products, PRODUCTS)
      .filter((p) => p.isActive !== false)
      .map(withProductBenefits)
    const localCategories = readJSON(ADMIN_KEYS.categories, CATEGORIES)
    return { products: localProducts, categories: localCategories, source: "local" }
  }

  const [categoriesRes, productsRes] = await Promise.all([
    supabase
      .from("categories")
      .select("slug, name_ar, name_en, description_ar, description_en, image_url, sort_order")
      .order("sort_order", { ascending: true }),
    supabase
      .from("products")
      .select(
        "id, slug, name_ar, name_en, description_ar, description_en, brand, price, compare_at_price, images, variants, specs, rating, reviews_count, sales, stock, is_new, is_best_seller, is_active, created_at, category:categories(slug)",
      )
      .eq("is_active", true)
      .order("created_at", { ascending: false }),
  ])

  if (categoriesRes.error) throw categoriesRes.error
  if (productsRes.error) throw productsRes.error

  return {
    categories: ((categoriesRes.data ?? []) as unknown as CategoryRow[]).map(mapCategory),
    products: ((productsRes.data ?? []) as unknown as ProductRow[]).map(mapProduct),
    source: "live",
  }
}

type ReviewRow = {
  id: string
  rating: number
  title_ar: string | null
  title_en: string | null
  body_ar: string | null
  body_en: string | null
  author_name_ar: string | null
  author_name_en: string | null
  is_verified: boolean
  created_at: string
}

export async function fetchProductReviews(product: Product): Promise<Review[]> {
  if (!isSupabaseConfigured || !supabase) {
    await sleep(250)
    return getProductReviews(product)
  }

  const { data, error } = await supabase
    .from("product_reviews")
    .select(
      "id, rating, title_ar, title_en, body_ar, body_en, author_name_ar, author_name_en, is_verified, created_at",
    )
    .eq("product_id", product.id)
    .order("created_at", { ascending: false })
    .limit(20)

  if (error) throw error

  return ((data ?? []) as unknown as ReviewRow[]).map((r) => ({
    id: r.id,
    productId: product.id,
    author: {
      ar: r.author_name_ar || r.author_name_en || "",
      en: r.author_name_en || r.author_name_ar || "",
    },
    rating: r.rating,
    date: r.created_at,
    title: { ar: r.title_ar ?? "", en: r.title_en ?? "" },
    body: { ar: r.body_ar ?? "", en: r.body_en ?? "" },
    verified: r.is_verified,
  }))
}
