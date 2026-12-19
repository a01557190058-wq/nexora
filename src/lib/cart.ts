import type { LocalizedText, Product } from "@/types/product"

/**
 * Cart domain: item shape (guest-localStorage & DB-synced compatible),
 * totals/shipping/discount maths, and guest↔user merge logic.
 * Shipping: free over EGP 500 (after discount), otherwise flat EGP 40.
 */

export const FREE_SHIPPING_THRESHOLD = 500
export const SHIPPING_FEE = 40

export const DISCOUNT_CODES: Record<string, number> = {
  NEXORA10: 10,
  WELCOME15: 15,
}

export type CartItem = {
  /** productId + variantKey — stable identity within a cart. */
  key: string
  productId: string
  slug: string
  name: LocalizedText
  price: number
  compareAtPrice?: number | null
  image?: string
  quantity: number
  /** Stock snapshot for validation (refreshed from catalogue). */
  stock: number
  size?: string
  colorId?: string
  colorName?: LocalizedText
  variantKey: string
}

export function variantKeyOf(size?: string, colorId?: string): string {
  const parts: string[] = []
  if (size) parts.push(`size:${size}`)
  if (colorId) parts.push(`color:${colorId}`)
  return parts.join("|")
}

export function parseVariantKey(key: string): { size?: string; colorId?: string } {
  const out: { size?: string; colorId?: string } = {}
  for (const part of key.split("|")) {
    if (part.startsWith("size:")) out.size = part.slice(5)
    if (part.startsWith("color:")) out.colorId = part.slice(6)
  }
  return out
}

export function makeCartItem(
  product: Product,
  selections: { size?: string; colorId?: string },
  quantity: number,
): CartItem {
  const variantKey = variantKeyOf(selections.size, selections.colorId)
  const color = product.colors?.find((c) => c.id === selections.colorId)
  return {
    key: `${product.id}::${variantKey}`,
    productId: product.id,
    slug: product.slug,
    name: product.name,
    price: product.price,
    compareAtPrice: product.compareAtPrice,
    image: product.image,
    quantity,
    stock: product.stock,
    size: selections.size,
    colorId: selections.colorId,
    colorName: color?.name,
    variantKey,
  }
}

/** A discount resolved from the DB/local catalogue (percent or fixed EGP). */
export type ResolvedDiscount = {
  type: "percent" | "fixed"
  value: number
}

export type CartTotals = {
  subtotal: number
  discountPercent: number
  discount: number
  shipping: number
  total: number
  /** Subtotal after discount — the figure the free-shipping rule uses. */
  afterDiscount: number
  /** >0 while free shipping is not yet unlocked. */
  amountToFreeShipping: number
  freeShippingUnlocked: boolean
}

export function computeTotals(
  items: CartItem[],
  code?: string | null,
  resolved?: ResolvedDiscount | null,
): CartTotals {
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const percent = resolved
    ? resolved.type === "percent"
      ? resolved.value
      : 0
    : code
      ? (DISCOUNT_CODES[code.toUpperCase()] ?? 0)
      : 0
  const discount = resolved
    ? resolved.type === "percent"
      ? Math.round((subtotal * resolved.value) / 100)
      : Math.min(resolved.value, subtotal)
    : Math.round((subtotal * percent) / 100)
  const afterDiscount = subtotal - discount
  const shipping =
    items.length === 0 || afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE
  return {
    subtotal,
    discountPercent: percent,
    discount,
    shipping,
    total: afterDiscount + shipping,
    afterDiscount,
    amountToFreeShipping: Math.max(0, FREE_SHIPPING_THRESHOLD - afterDiscount),
    freeShippingUnlocked: items.length > 0 && afterDiscount >= FREE_SHIPPING_THRESHOLD,
  }
}

/** Returns the percent for a valid code, or null. Case-insensitive. */
export function validateDiscountCode(code: string): number | null {
  const normalized = code.trim().toUpperCase()
  return DISCOUNT_CODES[normalized] ?? null
}

/**
 * Merge two carts by line key (guest into DB cart on login).
 * Quantities are summed and capped at current stock when known.
 */
export function mergeCartItems(
  primary: CartItem[],
  secondary: CartItem[],
  stockByKey: Map<string, number>,
): CartItem[] {
  const byKey = new Map<string, CartItem>()
  for (const item of [...primary, ...secondary]) {
    const existing = byKey.get(item.key)
    if (existing) {
      const stock = stockByKey.get(item.key) ?? item.stock
      existing.quantity = Math.min(existing.quantity + item.quantity, stock)
    } else {
      byKey.set(item.key, { ...item })
    }
  }
  return [...byKey.values()].filter((i) => i.quantity > 0)
}

/** Migrate Phase-2 localStorage items ({productId,name:string,...}) forward. */
export function migrateLegacyItem(raw: unknown): CartItem | null {
  if (!raw || typeof raw !== "object") return null
  const r = raw as Record<string, unknown>
  if (typeof r.name === "object" && r.name !== null && "key" in r) {
    return r as unknown as CartItem
  }
  if (typeof r.productId !== "string" || typeof r.price !== "number") return null
  const [productId, size, colorId] = String(r.productId).split("::")
  const variantKey = variantKeyOf(size || undefined, colorId || undefined)
  return {
    key: `${productId}::${variantKey}`,
    productId: productId ?? "",
    slug: "",
    name: { ar: String(r.name ?? ""), en: String(r.name ?? "") },
    price: r.price,
    compareAtPrice: (r.compareAtPrice as number | null) ?? null,
    image: r.image as string | undefined,
    quantity: typeof r.quantity === "number" ? r.quantity : 1,
    stock: 999,
    size: size || undefined,
    colorId: colorId || undefined,
    variantKey,
  }
}
