import { CATEGORIES, PRODUCTS } from "@/data/catalog"
import { buildDemoOrders } from "@/data/adminDemo"
import { ADMIN_KEYS, readJSON, writeJSON } from "@/lib/localStore"
import { supabase, isSupabaseConfigured } from "@/lib/supabase"
import { GOVERNORATES, type ShippingRate } from "@/lib/shipping"
import { getLocalOrders } from "@/services/orderService"
import type { PlacedOrder } from "@/services/orderService"
import type { Category, Product } from "@/types/product"

/**
 * Admin data access. Live mode uses RLS-protected Supabase tables
 * (admin policies from supabase/admin_migration.sql — queries still fail
 * closed for non-admins). Local/demo mode persists to localStorage and
 * seeds demo orders so every admin screen works before keys are added.
 */

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/* --------------------------------------------------------------------- orders */

export type AdminOrderFilters = {
  search: string
  status: string // "all" or a status value
  fromDate: string // yyyy-mm-dd or ""
  toDate: string
}

function loadDemoOrders(): PlacedOrder[] {
  const stored = readJSON<PlacedOrder[] | null>(ADMIN_KEYS.demoOrders, null)
  if (Array.isArray(stored) && stored.length) return stored
  const seeded = buildDemoOrders()
  writeJSON(ADMIN_KEYS.demoOrders, seeded)
  return seeded
}

function persistDemoOrders(orders: PlacedOrder[]) {
  writeJSON(ADMIN_KEYS.demoOrders, orders)
}

/** All orders visible to admin in local mode (demo seed + real local orders). */
export function getLocalAdminOrders(): PlacedOrder[] {
  const demo = loadDemoOrders()
  const real = getLocalOrders()
  const byId = new Map<string, PlacedOrder>()
  for (const o of [...real, ...demo]) byId.set(o.id, o)
  return [...byId.values()].sort(
    (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt),
  )
}

function updateLocalOrderStatus(id: string, status: string): PlacedOrder | null {
  const demo = loadDemoOrders()
  const demoIdx = demo.findIndex((o) => o.id === id)
  if (demoIdx >= 0) {
    const next = demo.map((o) => (o.id === id ? { ...o, status } : o))
    persistDemoOrders(next)
    return next[demoIdx] ?? null
  }
  const real = getLocalOrders()
  const idx = real.findIndex((o) => o.id === id)
  if (idx >= 0) {
    const next = real.map((o) => (o.id === id ? { ...o, status } : o))
    writeJSON("nexora-orders", next)
    return next[idx] ?? null
  }
  return null
}

type AdminOrderRow = {
  id: string
  order_number: number | null
  status: string
  payment_method: string
  subtotal: number | string
  discount: number | string
  discount_code: string | null
  shipping_fee: number | string
  total: number | string
  customer_email: string | null
  shipping_address: Record<string, unknown> | null
  user_id: string | null
  created_at: string
  items?: {
    product_id: string | null
    name: string
    variant_key: string
    unit_price: number | string
    quantity: number
  }[]
}

function mapAdminOrder(row: AdminOrderRow): PlacedOrder {
  const address = row.shipping_address ?? {}
  const str = (...keys: string[]) => {
    for (const k of keys) {
      const v = address[k]
      if (typeof v === "string" && v) return v
    }
    return ""
  }
  return {
    id: row.id,
    orderNumber:
      row.order_number == null
        ? `NX-${row.id.slice(0, 8).toUpperCase()}`
        : `NX-${100000 + row.order_number}`,
    status: row.status,
    paymentMethod: row.payment_method === "online" ? "online" : "cod",
    subtotal: Number(row.subtotal),
    discount: Number(row.discount),
    discountCode: row.discount_code,
    shippingFee: Number(row.shipping_fee),
    total: Number(row.total),
    email: row.customer_email ?? str("email"),
    shippingAddress: {
      fullName: str("fullName", "full_name"),
      phone: str("phone"),
      email: str("email"),
      governorateSlug: str("governorateSlug", "governorate_slug"),
      city: str("city"),
      addressLine: str("addressLine", "address_line"),
      notes: str("notes") || undefined,
    },
    items: (row.items ?? []).map((i) => ({
      productId: i.product_id ?? "",
      name: { ar: i.name, en: i.name },
      variantKey: i.variant_key,
      unitPrice: Number(i.unit_price),
      quantity: i.quantity,
    })),
    createdAt: row.created_at,
  }
}

export async function fetchAdminOrders(
  filters: AdminOrderFilters,
): Promise<PlacedOrder[]> {
  if (!isSupabaseConfigured || !supabase) {
    await sleep(250)
    let orders = getLocalAdminOrders()
    const q = filters.search.trim().toLowerCase()
    if (q) {
      orders = orders.filter(
        (o) =>
          o.orderNumber.toLowerCase().includes(q) ||
          o.email.toLowerCase().includes(q) ||
          o.shippingAddress.fullName.toLowerCase().includes(q) ||
          o.shippingAddress.phone.includes(q),
      )
    }
    if (filters.status !== "all") {
      orders = orders.filter((o) => o.status === filters.status)
    }
    if (filters.fromDate) {
      orders = orders.filter((o) => o.createdAt.slice(0, 10) >= filters.fromDate)
    }
    if (filters.toDate) {
      orders = orders.filter((o) => o.createdAt.slice(0, 10) <= filters.toDate)
    }
    return orders
  }

  let query = supabase
    .from("orders")
    .select(
      "id, order_number, status, payment_method, subtotal, discount, discount_code, shipping_fee, total, customer_email, shipping_address, user_id, created_at, items:order_items(product_id, name, variant_key, unit_price, quantity)",
    )
    .order("created_at", { ascending: false })
    .limit(200)

  if (filters.status !== "all") query = query.eq("status", filters.status)
  if (filters.fromDate) query = query.gte("created_at", `${filters.fromDate}T00:00:00`)
  if (filters.toDate) query = query.lte("created_at", `${filters.toDate}T23:59:59`)
  const q = filters.search.trim()
  if (q) {
    const numeric = q.replace(/\D/g, "")
    query = numeric
      ? query.or(`customer_email.ilike.%${q}%,order_number.eq.${Number(numeric) - 100000}`)
      : query.ilike("customer_email", `%${q}%`)
  }

  const { data, error } = await query
  if (error) throw error
  return ((data ?? []) as unknown as AdminOrderRow[]).map(mapAdminOrder)
}

export async function fetchAdminOrder(id: string): Promise<PlacedOrder | null> {
  if (!isSupabaseConfigured || !supabase) {
    await sleep(200)
    return getLocalAdminOrders().find((o) => o.id === id) ?? null
  }
  const { data, error } = await supabase
    .from("orders")
    .select(
      "id, order_number, status, payment_method, subtotal, discount, discount_code, shipping_fee, total, customer_email, shipping_address, user_id, created_at, items:order_items(product_id, name, variant_key, unit_price, quantity)",
    )
    .eq("id", id)
    .maybeSingle()
  if (error) throw error
  return data ? mapAdminOrder(data as unknown as AdminOrderRow) : null
}

export async function updateOrderStatus(
  id: string,
  status: string,
): Promise<PlacedOrder | null> {
  if (!isSupabaseConfigured || !supabase) {
    await sleep(220)
    return updateLocalOrderStatus(id, status)
  }
  const { data, error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", id)
    .select("*, items:order_items(product_id, name, variant_key, unit_price, quantity)")
    .single()
  if (error) throw error
  return mapAdminOrder(data as unknown as AdminOrderRow)
}

export async function bulkUpdateOrderStatus(
  ids: string[],
  status: string,
): Promise<void> {
  if (!ids.length) return
  if (!isSupabaseConfigured || !supabase) {
    await sleep(250)
    for (const id of ids) updateLocalOrderStatus(id, status)
    return
  }
  const { error } = await supabase
    .from("orders")
    .update({ status })
    .in("id", ids)
  if (error) throw error
}

/* ------------------------------------------------------------------ customers */

export type AdminCustomer = {
  id: string
  fullName: string
  email: string
  phone: string
  ordersCount: number
  totalSpent: number
  lastOrderAt: string | null
  createdAt: string | null
}

function customersFromOrders(orders: PlacedOrder[]): AdminCustomer[] {
  const byEmail = new Map<string, AdminCustomer>()
  for (const o of orders) {
    const key = o.email || o.id
    const existing = byEmail.get(key)
    const spent = o.status === "cancelled" ? 0 : o.total
    if (existing) {
      existing.ordersCount += 1
      existing.totalSpent += spent
      if (!existing.lastOrderAt || o.createdAt > existing.lastOrderAt) {
        existing.lastOrderAt = o.createdAt
      }
      if (!existing.createdAt || o.createdAt < existing.createdAt) {
        existing.createdAt = o.createdAt
      }
    } else {
      byEmail.set(key, {
        id: key,
        fullName: o.shippingAddress.fullName,
        email: o.email,
        phone: o.shippingAddress.phone,
        ordersCount: 1,
        totalSpent: spent,
        lastOrderAt: o.createdAt,
        createdAt: o.createdAt,
      })
    }
  }
  return [...byEmail.values()].sort((a, b) => b.totalSpent - a.totalSpent)
}

export async function fetchCustomers(): Promise<AdminCustomer[]> {
  if (!isSupabaseConfigured || !supabase) {
    await sleep(250)
    return customersFromOrders(getLocalAdminOrders())
  }

  const [profilesRes, ordersRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, email, phone, created_at")
      .order("created_at", { ascending: false }),
    supabase
      .from("orders")
      .select("user_id, customer_email, total, status, created_at, shipping_address")
      .order("created_at", { ascending: false }),
  ])
  if (profilesRes.error) throw profilesRes.error
  if (ordersRes.error) throw ordersRes.error

  const ordersByUser = new Map<string, { count: number; spent: number; last: string | null }>()
  for (const o of (ordersRes.data ?? []) as {
    user_id: string | null
    total: number | string
    status: string
    created_at: string
  }[]) {
    if (!o.user_id) continue
    const cur = ordersByUser.get(o.user_id) ?? { count: 0, spent: 0, last: null }
    cur.count += 1
    if (o.status !== "cancelled") cur.spent += Number(o.total)
    if (!cur.last || o.created_at > cur.last) cur.last = o.created_at
    ordersByUser.set(o.user_id, cur)
  }

  const customers: AdminCustomer[] = (
    (profilesRes.data ?? []) as {
      id: string
      full_name: string | null
      email: string | null
      phone: string | null
      created_at: string
    }[]
  ).map((p) => {
    const agg = ordersByUser.get(p.id)
    return {
      id: p.id,
      fullName: p.full_name ?? "",
      email: p.email ?? "",
      phone: p.phone ?? "",
      ordersCount: agg?.count ?? 0,
      totalSpent: agg?.spent ?? 0,
      lastOrderAt: agg?.last ?? null,
      createdAt: p.created_at,
    }
  })
  return customers.sort((a, b) => b.totalSpent - a.totalSpent)
}

export async function fetchCustomerOrders(customerId: string): Promise<PlacedOrder[]> {
  if (!isSupabaseConfigured || !supabase) {
    await sleep(200)
    return getLocalAdminOrders().filter(
      (o) => o.email === customerId || o.id === customerId,
    )
  }
  const { data, error } = await supabase
    .from("orders")
    .select(
      "id, order_number, status, payment_method, subtotal, discount, discount_code, shipping_fee, total, customer_email, shipping_address, user_id, created_at, items:order_items(product_id, name, variant_key, unit_price, quantity)",
    )
    .eq("user_id", customerId)
    .order("created_at", { ascending: false })
  if (error) throw error
  return ((data ?? []) as unknown as AdminOrderRow[]).map(mapAdminOrder)
}

/* ------------------------------------------------------------------ products */

function readAdminProducts(): Product[] {
  const stored = readJSON<Product[]>(ADMIN_KEYS.products, [])
  if (Array.isArray(stored) && stored.length) return stored
  const seeded = PRODUCTS.map((p) => ({ ...p, isActive: p.isActive ?? true }))
  writeJSON(ADMIN_KEYS.products, seeded)
  return seeded
}

function writeAdminProducts(products: Product[]) {
  writeJSON(ADMIN_KEYS.products, products)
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
  is_active: boolean
  created_at: string
  category?: { slug: string } | null
}

function mapAdminProduct(row: ProductRow): Product {
  const images = row.images?.length ? row.images : []
  return {
    id: row.id,
    slug: row.slug,
    name: { ar: row.name_ar, en: row.name_en },
    description: { ar: row.description_ar ?? "", en: row.description_en ?? "" },
    brand: row.brand ?? undefined,
    category: row.category?.slug ?? "",
    price: Number(row.price),
    compareAtPrice: row.compare_at_price == null ? null : Number(row.compare_at_price),
    image: images[0] ?? "",
    images,
    rating: Number(row.rating),
    reviewsCount: row.reviews_count ?? 0,
    sales: row.sales ?? 0,
    stock: row.stock,
    sizes: row.variants?.sizes,
    colors: row.variants?.colors?.map((c) => ({
      id: c.id,
      value: c.value,
      name: { ar: c.name?.ar ?? c.id, en: c.name?.en ?? c.id },
    })),
    specs: row.specs ?? [],
    isNew: row.is_new,
    isBestSeller: row.is_best_seller,
    isActive: row.is_active,
    createdAt: row.created_at,
  }
}

async function categoryIdBySlug(slug: string): Promise<string | null> {
  if (!supabase) return null
  const { data } = await supabase
    .from("categories")
    .select("id")
    .eq("slug", slug)
    .maybeSingle()
  return (data?.id as string | undefined) ?? null
}

function productToRow(p: Product, categoryId: string | null) {
  return {
    slug: p.slug,
    name_ar: p.name.ar,
    name_en: p.name.en,
    description_ar: p.description.ar || null,
    description_en: p.description.en || null,
    brand: p.brand || null,
    category_id: categoryId,
    price: p.price,
    compare_at_price: p.compareAtPrice,
    images: p.images?.length ? p.images : [p.image],
    variants: {
      ...(p.sizes?.length ? { sizes: p.sizes } : {}),
      ...(p.colors?.length ? { colors: p.colors } : {}),
    },
    specs: p.specs ?? [],
    rating: p.rating,
    reviews_count: p.reviewsCount,
    sales: p.sales,
    stock: p.stock,
    is_new: Boolean(p.isNew),
    is_best_seller: Boolean(p.isBestSeller),
    is_active: p.isActive !== false,
  }
}

export async function fetchAdminProducts(): Promise<Product[]> {
  if (!isSupabaseConfigured || !supabase) {
    await sleep(250)
    return readAdminProducts()
  }
  const { data, error } = await supabase
    .from("products")
    .select(
      "id, slug, name_ar, name_en, description_ar, description_en, brand, price, compare_at_price, images, variants, specs, rating, reviews_count, sales, stock, is_new, is_best_seller, is_active, created_at, category:categories(slug)",
    )
    .order("created_at", { ascending: false })
  if (error) throw error
  return ((data ?? []) as unknown as ProductRow[]).map(mapAdminProduct)
}

export async function saveAdminProduct(product: Product): Promise<Product> {
  if (!isSupabaseConfigured || !supabase) {
    await sleep(250)
    const all = readAdminProducts()
    const exists = all.some((p) => p.id === product.id)
    const next = exists
      ? all.map((p) => (p.id === product.id ? product : p))
      : [product, ...all]
    writeAdminProducts(next)
    return product
  }

  const categoryId = await categoryIdBySlug(product.category)
  const row = productToRow(product, categoryId)
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    product.id,
  )
  if (isUuid) {
    const { data, error } = await supabase
      .from("products")
      .update(row)
      .eq("id", product.id)
      .select("*, category:categories(slug)")
      .single()
    if (error) throw error
    return mapAdminProduct(data as unknown as ProductRow)
  }
  const { data, error } = await supabase
    .from("products")
    .insert(row)
    .select("*, category:categories(slug)")
    .single()
  if (error) throw error
  return mapAdminProduct(data as unknown as ProductRow)
}

export async function deleteAdminProduct(id: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    await sleep(200)
    writeAdminProducts(readAdminProducts().filter((p) => p.id !== id))
    return
  }
  const { error } = await supabase.from("products").delete().eq("id", id)
  if (error) throw error
}

export async function setProductActive(id: string, active: boolean): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    writeAdminProducts(
      readAdminProducts().map((p) => (p.id === id ? { ...p, isActive: active } : p)),
    )
    return
  }
  const { error } = await supabase
    .from("products")
    .update({ is_active: active })
    .eq("id", id)
  if (error) throw error
}

/** Upload product images → Supabase Storage (live) or data URLs (local). */
export async function uploadProductImages(files: File[]): Promise<string[]> {
  if (!files.length) return []
  if (!isSupabaseConfigured || !supabase) {
    return Promise.all(
      files.map(
        (file) =>
          new Promise<string>((resolve, reject) => {
            const reader = new FileReader()
            reader.onload = () => resolve(String(reader.result))
            reader.onerror = () => reject(reader.error)
            reader.readAsDataURL(file)
          }),
      ),
    )
  }

  const urls: string[] = []
  for (const file of files) {
    const path = `products/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${file.name.replace(/\s+/g, "-")}`
    const { error } = await supabase.storage.from("product-images").upload(path, file, {
      contentType: file.type,
      upsert: false,
    })
    if (error) throw error
    urls.push(supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl)
  }
  return urls
}

/* ---------------------------------------------------------------- categories */

function readAdminCategories(): Category[] {
  const stored = readJSON<Category[]>(ADMIN_KEYS.categories, [])
  if (Array.isArray(stored) && stored.length) return stored
  writeJSON(ADMIN_KEYS.categories, CATEGORIES)
  return CATEGORIES
}

export async function fetchAdminCategories(): Promise<Category[]> {
  if (!isSupabaseConfigured || !supabase) {
    await sleep(200)
    return readAdminCategories()
  }
  const { data, error } = await supabase
    .from("categories")
    .select("slug, name_ar, name_en, description_ar, description_en, image_url, sort_order")
    .order("sort_order", { ascending: true })
  if (error) throw error
  return ((data ?? []) as {
    slug: string
    name_ar: string
    name_en: string
    description_ar: string | null
    description_en: string | null
    image_url: string | null
  }[]).map((r) => ({
    slug: r.slug,
    name: { ar: r.name_ar, en: r.name_en },
    description: { ar: r.description_ar ?? "", en: r.description_en ?? "" },
    image: r.image_url ?? "",
  }))
}

export async function saveAdminCategory(category: Category, originalSlug?: string): Promise<Category> {
  if (!isSupabaseConfigured || !supabase) {
    await sleep(200)
    const all = readAdminCategories()
    const exists = all.some((c) => c.slug === (originalSlug ?? category.slug))
    const next = exists
      ? all.map((c) => (c.slug === (originalSlug ?? category.slug) ? category : c))
      : [...all, category]
    writeJSON(ADMIN_KEYS.categories, next)
    return category
  }

  const row = {
    slug: category.slug,
    name_ar: category.name.ar,
    name_en: category.name.en,
    description_ar: category.description.ar || null,
    description_en: category.description.en || null,
    image_url: category.image || null,
    sort_order: 0,
  }
  const key = originalSlug ?? category.slug
  const { data, error } = await supabase
    .from("categories")
    .upsert(row, { onConflict: "slug" })
    .select("slug, name_ar, name_en, description_ar, description_en, image_url")
    .single()
  if (error) throw error
  void key
  const d = data as unknown as {
    slug: string
    name_ar: string
    name_en: string
    description_ar: string | null
    description_en: string | null
    image_url: string | null
  }
  return {
    slug: d.slug,
    name: { ar: d.name_ar, en: d.name_en },
    description: { ar: d.description_ar ?? "", en: d.description_en ?? "" },
    image: d.image_url ?? "",
  }
}

export async function deleteAdminCategory(slug: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    await sleep(200)
    writeJSON(
      ADMIN_KEYS.categories,
      readAdminCategories().filter((c) => c.slug !== slug),
    )
    return
  }
  const { error } = await supabase.from("categories").delete().eq("slug", slug)
  if (error) throw error
}

/* -------------------------------------------------------------- shipping rates */

export async function fetchAdminShippingRates(): Promise<ShippingRate[]> {
  if (!isSupabaseConfigured || !supabase) {
    await sleep(200)
    const stored = readJSON<ShippingRate[]>(ADMIN_KEYS.shipping, [])
    return stored.length ? stored : GOVERNORATES
  }
  const { data, error } = await supabase
    .from("shipping_rates")
    .select("governorate_slug, name_ar, name_en, fee, is_active")
    .order("sort_order", { ascending: true })
  if (error) throw error
  return ((data ?? []) as {
    governorate_slug: string
    name_ar: string
    name_en: string
    fee: number | string
    is_active: boolean
  }[]).map((r) => ({
    slug: r.governorate_slug,
    name: { ar: r.name_ar, en: r.name_en },
    fee: Number(r.fee),
    isActive: r.is_active,
  }))
}

export async function saveShippingRates(rates: ShippingRate[]): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    await sleep(250)
    writeJSON(ADMIN_KEYS.shipping, rates)
    return
  }
  for (const rate of rates) {
    const { error } = await supabase
      .from("shipping_rates")
      .update({ fee: rate.fee, is_active: rate.isActive !== false })
      .eq("governorate_slug", rate.slug)
    if (error) throw error
  }
}
