import { supabase, isSupabaseConfigured } from "@/lib/supabase"
import { incrementDiscountUsage } from "@/services/discountService"
import { ADMIN_KEYS, readJSON } from "@/lib/localStore"
import type { CartItem } from "@/lib/cart"
import {
  GOVERNORATES,
  type ShippingRate,
} from "@/lib/shipping"
import type { LocalizedText } from "@/types/product"

/**
 * Orders + payments data access.
 * Live mode: `shipping_rates` table, `create_order` RPC (atomic stock
 * decrement), and the `create-payment` / `send-order-confirmation`
 * Edge Functions (secrets server-side only).
 * Local/demo mode: orders persist to localStorage so the full checkout
 * flow can be exercised before Supabase is configured.
 */

export type ShippingAddressDraft = {
  fullName: string
  phone: string
  email: string
  governorateSlug: string
  city: string
  addressLine: string
  notes?: string
}

export type OrderItemSnapshot = {
  productId: string
  name: LocalizedText
  variantKey: string
  unitPrice: number
  quantity: number
}

export type PlacedOrder = {
  id: string
  /** Display number, e.g. "NX-100042". */
  orderNumber: string
  status: string
  paymentMethod: "cod" | "online"
  subtotal: number
  discount: number
  discountCode: string | null
  shippingFee: number
  total: number
  email: string
  shippingAddress: ShippingAddressDraft
  items: OrderItemSnapshot[]
  createdAt: string
}

type PlaceOrderParams = {
  items: CartItem[]
  userId: string | null
  email: string
  shippingAddress: ShippingAddressDraft
  subtotal: number
  discount: number
  discountCode: string | null
  shippingFee: number
  total: number
  paymentMethod: "cod" | "online"
}

const LOCAL_ORDERS_KEY = "nexora-orders"
const LAST_ORDER_KEY = "nexora-last-order"

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/* -------------------------------------------------------------- shipping rates */

export async function fetchShippingRates(): Promise<ShippingRate[]> {
  if (!isSupabaseConfigured || !supabase) {
    return readJSON<ShippingRate[]>(ADMIN_KEYS.shipping, GOVERNORATES).filter(
      (r) => r.isActive !== false,
    )
  }
  try {
    const { data, error } = await supabase
      .from("shipping_rates")
      .select("governorate_slug, name_ar, name_en, fee")
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
    if (error) throw error
    if (!data?.length) return GOVERNORATES
    return data.map((r) => ({
      slug: r.governorate_slug as string,
      name: { ar: r.name_ar as string, en: r.name_en as string },
      fee: Number(r.fee),
    }))
  } catch (err) {
    console.warn("[NEXORA] shipping_rates fetch failed, using defaults:", err)
    return GOVERNORATES
  }
}

/* ------------------------------------------------------------------ local mode */

export function getLocalOrders(): PlacedOrder[] {
  try {
    const raw = localStorage.getItem(LOCAL_ORDERS_KEY)
    const parsed = raw ? (JSON.parse(raw) as PlacedOrder[]) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveLocalOrder(order: PlacedOrder): PlacedOrder {
  const orders = [order, ...getLocalOrders()]
  try {
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(orders))
  } catch {
    /* storage unavailable */
  }
  return order
}

export function saveLastOrder(order: PlacedOrder) {
  try {
    sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order))
  } catch {
    /* storage unavailable */
  }
}

export function loadLastOrder(): PlacedOrder | null {
  try {
    const raw = sessionStorage.getItem(LAST_ORDER_KEY)
    return raw ? (JSON.parse(raw) as PlacedOrder) : null
  } catch {
    return null
  }
}

/* ------------------------------------------------------------------- placing */

function formatOrderNumber(n: number | null | undefined, fallbackId: string): string {
  if (n == null) return `NX-${fallbackId.slice(0, 8).toUpperCase()}`
  return `NX-${100000 + n}`
}

type OrderRow = {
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
  created_at: string
}

function mapOrderRow(row: OrderRow, items: OrderItemSnapshot[]): PlacedOrder {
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
    orderNumber: formatOrderNumber(row.order_number, row.id),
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
    items,
    createdAt: row.created_at,
  }
}

export class InsufficientStockError extends Error {
  constructor() {
    super("insufficient-stock")
    this.name = "InsufficientStockError"
  }
}

function cartToOrderItems(items: CartItem[]): OrderItemSnapshot[] {
  return items.map((i) => ({
    productId: i.productId,
    name: i.name,
    variantKey: i.variantKey,
    unitPrice: i.price,
    quantity: i.quantity,
  }))
}

export async function placeOrder(params: PlaceOrderParams): Promise<PlacedOrder> {
  const orderItems = cartToOrderItems(params.items)

  if (!isSupabaseConfigured || !supabase) {
    // Demo mode: persist locally (stock is decremented by the DB RPC live).
    await sleep(600)
    const existing = getLocalOrders()
    const order: PlacedOrder = {
      id:
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `local-${Date.now()}`,
      orderNumber: `NX-${100001 + existing.length}`,
      status: params.paymentMethod === "online" ? "pending_payment" : "pending",
      paymentMethod: params.paymentMethod,
      subtotal: params.subtotal,
      discount: params.discount,
      discountCode: params.discountCode,
      shippingFee: params.shippingFee,
      total: params.total,
      email: params.email,
      shippingAddress: params.shippingAddress,
      items: orderItems,
      createdAt: new Date().toISOString(),
    }
    void incrementDiscountUsage(params.discountCode)
    return saveLocalOrder(order)
  }

  const { data, error } = await supabase.rpc("create_order", {
    p_user_id: params.userId,
    p_email: params.email || null,
    p_subtotal: params.subtotal,
    p_discount: params.discount,
    p_discount_code: params.discountCode,
    p_shipping_fee: params.shippingFee,
    p_total: params.total,
    p_payment_method: params.paymentMethod,
    p_shipping_address: params.shippingAddress,
    p_items: params.items.map((i) => ({
      product_id: i.productId,
      name: i.name.en || i.name.ar,
      variant_key: i.variantKey,
      unit_price: i.price,
      quantity: i.quantity,
    })),
  })

  if (error) {
    if (/insufficient stock/i.test(error.message)) throw new InsufficientStockError()
    throw error
  }

  const row = data as unknown as OrderRow
  void incrementDiscountUsage(params.discountCode)
  return mapOrderRow(row, orderItems)
}

/* ------------------------------------------------------------------- payments */

/** Thrown when no payment provider is configured server-side. */
export class PaymentNotConfiguredError extends Error {
  constructor() {
    super("payment-not-configured")
    this.name = "PaymentNotConfiguredError"
  }
}

export async function createPaymentRedirect(order: PlacedOrder): Promise<string> {
  if (!isSupabaseConfigured || !supabase) throw new PaymentNotConfiguredError()

  const { data, error } = await supabase.functions.invoke("create-payment", {
    body: {
      orderId: order.id,
      orderNumber: order.orderNumber,
      amount: order.total,
      currency: "EGP",
      email: order.email,
      name: order.shippingAddress.fullName,
      phone: order.shippingAddress.phone,
      items: order.items.map((i) => ({
        name: i.name.en || i.name.ar,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
      })),
    },
  })

  if (error) {
    // Edge Function returns 503 {error:"payment-not-configured"} when no
    // provider secrets are set — surface that distinctly for the UI.
    throw new PaymentNotConfiguredError()
  }
  const url = (data as { redirectUrl?: string } | null)?.redirectUrl
  if (!url) throw new PaymentNotConfiguredError()
  return url
}

/** Fire-and-forget confirmation email (no-op until Resend is configured). */
export async function sendOrderConfirmation(order: PlacedOrder): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false
  try {
    const { data, error } = await supabase.functions.invoke("send-order-confirmation", {
      body: {
        email: order.email,
        name: order.shippingAddress.fullName,
        orderNumber: order.orderNumber.replace(/^NX-/, ""),
        total: order.total,
        items: order.items.map((i) => ({
          name: i.name.en || i.name.ar,
          quantity: i.quantity,
        })),
      },
    })
    if (error) return false
    return Boolean((data as { sent?: boolean } | null)?.sent)
  } catch {
    return false
  }
}

/** Notify the customer about an order-status change (admin action). */
export async function sendOrderStatusEmail(
  order: PlacedOrder,
  statusLabel: string,
): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false
  try {
    const { data, error } = await supabase.functions.invoke("send-order-confirmation", {
      body: {
        email: order.email,
        name: order.shippingAddress.fullName,
        orderNumber: order.orderNumber.replace(/^NX-/, ""),
        total: order.total,
        statusLabel,
        items: order.items.map((i) => ({
          name: i.name.en || i.name.ar,
          quantity: i.quantity,
        })),
      },
    })
    if (error) return false
    return Boolean((data as { sent?: boolean } | null)?.sent)
  } catch {
    return false
  }
}

/* -------------------------------------------------------------------- history */

type OrderWithItemsRow = OrderRow & {
  items: {
    product_id: string | null
    name: string
    variant_key: string
    unit_price: number | string
    quantity: number
  }[] | null
}

export async function fetchUserOrders(userId: string | null): Promise<PlacedOrder[]> {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return getLocalOrders()
  }

  const { data, error } = await supabase
    .from("orders")
    .select(
      "id, order_number, status, payment_method, subtotal, discount, discount_code, shipping_fee, total, customer_email, shipping_address, created_at, items:order_items(product_id, name, variant_key, unit_price, quantity)",
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  if (error) throw error

  return ((data ?? []) as unknown as OrderWithItemsRow[]).map((row) =>
    mapOrderRow(
      row,
      (row.items ?? []).map((i) => ({
        productId: i.product_id ?? "",
        name: { ar: i.name, en: i.name },
        variantKey: i.variant_key,
        unitPrice: Number(i.unit_price),
        quantity: i.quantity,
      })),
    ),
  )
}
