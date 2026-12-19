import { supabase } from "@/lib/supabase"
import { parseVariantKey, type CartItem } from "@/lib/cart"
import type { Product } from "@/types/product"

/**
 * Supabase persistence for cart_items / wishlist_items (logged-in users).
 * Callers (Cart/Wishlist contexts) invoke these only in live mode and
 * handle errors with toasts — the UI state stays optimistic.
 */

type CartRow = {
  product_id: string
  variant_key: string
  variant_label_ar: string | null
  variant_label_en: string | null
  quantity: number
  product: {
    slug: string
    name_ar: string
    name_en: string
    price: number | string
    compare_at_price: number | string | null
    images: string[] | null
    stock: number
    variants: Product["colors"] | { colors?: Product["colors"] } | null
  } | null
}

function colorNameFor(
  variants: unknown,
  colorId?: string,
): CartItem["colorName"] | undefined {
  const list = (
    Array.isArray(variants)
      ? variants
      : (variants as { colors?: Product["colors"] } | null)?.colors
  ) as Product["colors"] | undefined
  return list?.find((c) => c.id === colorId)?.name
}

export async function fetchUserCart(userId: string): Promise<CartItem[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from("cart_items")
    .select(
      "product_id, variant_key, variant_label_ar, variant_label_en, quantity, product:products(slug, name_ar, name_en, price, compare_at_price, images, stock, variants)",
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: true })

  if (error) throw error

  const items: CartItem[] = []
  for (const row of (data ?? []) as unknown as CartRow[]) {
    if (!row.product) continue
    const { size, colorId } = parseVariantKey(row.variant_key ?? "")
    items.push({
      key: `${row.product_id}::${row.variant_key ?? ""}`,
      productId: row.product_id,
      slug: row.product.slug,
      name: { ar: row.product.name_ar, en: row.product.name_en },
      price: Number(row.product.price),
      compareAtPrice:
        row.product.compare_at_price == null
          ? null
          : Number(row.product.compare_at_price),
      image: row.product.images?.[0],
      quantity: row.quantity,
      stock: row.product.stock,
      size,
      colorId,
      colorName: colorNameFor(row.product.variants as never, colorId),
      variantKey: row.variant_key ?? "",
    })
  }
  return items
}

function variantLabels(item: CartItem) {
  return {
    variant_label_ar: item.colorName?.ar ?? null,
    variant_label_en: item.colorName?.en ?? null,
  }
}

export async function upsertCartItem(userId: string, item: CartItem): Promise<void> {
  if (!supabase) return
  const { error } = await supabase.from("cart_items").upsert(
    {
      user_id: userId,
      product_id: item.productId,
      variant_key: item.variantKey,
      ...variantLabels(item),
      quantity: item.quantity,
    },
    { onConflict: "user_id,product_id,variant_key" },
  )
  if (error) throw error
}

export async function deleteCartItem(
  userId: string,
  productId: string,
  variantKey: string,
): Promise<void> {
  if (!supabase) return
  const { error } = await supabase
    .from("cart_items")
    .delete()
    .eq("user_id", userId)
    .eq("product_id", productId)
    .eq("variant_key", variantKey)
  if (error) throw error
}

export async function clearUserCart(userId: string): Promise<void> {
  if (!supabase) return
  const { error } = await supabase
    .from("cart_items")
    .delete()
    .eq("user_id", userId)
  if (error) throw error
}

/* ------------------------------------------------------------------ wishlist */

export async function fetchUserWishlist(userId: string): Promise<string[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from("wishlist_items")
    .select("product_id")
    .eq("user_id", userId)
  if (error) throw error
  return ((data ?? []) as { product_id: string }[]).map((r) => r.product_id)
}

export async function addWishlistItem(userId: string, productId: string): Promise<void> {
  if (!supabase) return
  const { error } = await supabase
    .from("wishlist_items")
    .upsert({ user_id: userId, product_id: productId }, { onConflict: "user_id,product_id" })
  if (error) throw error
}

export async function removeWishlistItem(userId: string, productId: string): Promise<void> {
  if (!supabase) return
  const { error } = await supabase
    .from("wishlist_items")
    .delete()
    .eq("user_id", userId)
    .eq("product_id", productId)
  if (error) throw error
}
