import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { toast } from "sonner"

import { trackAddToCart } from "@/lib/analytics"
import { useAuth } from "@/context/AuthContext"
import { useCatalog } from "@/context/CatalogContext"
import { useLanguage } from "@/context/LanguageContext"
import {
  computeTotals,
  mergeCartItems,
  migrateLegacyItem,
  validateDiscountCode,
  type CartItem,
  type CartTotals,
} from "@/lib/cart"
import {
  clearUserCart,
  deleteCartItem,
  fetchUserCart,
  upsertCartItem,
} from "@/services/cartService"
import {
  DEFAULT_DISCOUNT_CODES,
  fetchActiveDiscountCodes,
  resolveDiscount,
  type DiscountCode,
} from "@/services/discountService"

export type { CartItem } from "@/lib/cart"

type CartContextValue = {
  items: CartItem[]
  count: number
  subtotal: number
  totals: CartTotals
  appliedCode: string | null
  applyDiscount: (code: string) => boolean
  removeDiscount: () => void
  isOpen: boolean
  openCart: () => void
  closeCart: () => void
  /** Returns false (with an error toast) when stock would be exceeded. */
  addItem: (item: CartItem, quantity?: number) => boolean
  removeItem: (key: string) => void
  updateQuantity: (key: string, quantity: number) => void
  clear: () => void
  /** True while the DB cart is being fetched/merged after login. */
  syncing: boolean
}

const CartContext = createContext<CartContextValue | null>(null)
const STORAGE_KEY = "nexora-cart"
const CODE_STORAGE_KEY = "nexora-cart-code"

function loadGuestCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown[]
    if (!Array.isArray(parsed)) return []
    return parsed
      .map(migrateLegacyItem)
      .filter((i): i is CartItem => i !== null)
  } catch {
    return []
  }
}

function loadGuestCode(): string | null {
  try {
    const code = localStorage.getItem(CODE_STORAGE_KEY)
    return code && validateDiscountCode(code) ? code.toUpperCase() : null
  } catch {
    return null
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { dict } = useLanguage()
  const { products, loading: catalogLoading, productBySlug, isLive } = useCatalog()
  const { user } = useAuth()

  const [items, setItems] = useState<CartItem[]>(loadGuestCart)
  const [appliedCode, setAppliedCode] = useState<string | null>(loadGuestCode)
  const [isOpen, setIsOpen] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [discountCodes, setDiscountCodes] = useState<DiscountCode[]>(DEFAULT_DISCOUNT_CODES)

  /* Load admin-managed discount codes (DB when configured, else local).
     Re-loads when the admin page signals a change via window event. */
  useEffect(() => {
    let cancelled = false
    const load = () => {
      fetchActiveDiscountCodes()
        .then((codes) => {
          if (!cancelled && codes.length) setDiscountCodes(codes)
        })
        .catch(() => {
          /* defaults remain in effect */
        })
    }
    load()
    window.addEventListener("nexora-discounts-changed", load)
    return () => {
      cancelled = true
      window.removeEventListener("nexora-discounts-changed", load)
    }
  }, [])

  const itemsRef = useRef(items)
  useEffect(() => {
    itemsRef.current = items
  }, [items])
  const mergedForUser = useRef<string | null>(null)
  const reconciled = useRef(false)

  const liveUser = isLive && user ? user : null

  /* Persist guest cart (and discount code) locally. */
  useEffect(() => {
    if (liveUser) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      /* storage unavailable */
    }
  }, [items, liveUser])

  useEffect(() => {
    try {
      if (appliedCode) localStorage.setItem(CODE_STORAGE_KEY, appliedCode)
      else localStorage.removeItem(CODE_STORAGE_KEY)
    } catch {
      /* storage unavailable */
    }
  }, [appliedCode])

  /* Reconcile local snapshots with the freshest catalogue data once loaded:
     refresh price/name/image/stock, clamp quantities, drop sold-out lines. */
  useEffect(() => {
    if (catalogLoading || reconciled.current || products.length === 0) return
    reconciled.current = true
    setItems((prev) =>
      prev
        .map((item) => {
          const product =
            (item.slug ? productBySlug(item.slug) : undefined) ??
            products.find((p) => p.id === item.productId)
          if (!product) return item
          return {
            ...item,
            productId: product.id,
            slug: product.slug,
            name: product.name,
            price: product.price,
            compareAtPrice: product.compareAtPrice,
            image: product.image,
            stock: product.stock,
            quantity: Math.min(item.quantity, product.stock),
          }
        })
        .filter((i) => i.quantity > 0),
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [catalogLoading, products.length])

  /* Merge guest cart into the DB cart on login (once per user). */
  useEffect(() => {
    if (!liveUser) {
      mergedForUser.current = null
      return
    }
    if (catalogLoading || mergedForUser.current === liveUser.id) return
    mergedForUser.current = liveUser.id
    setSyncing(true)

    const guestItems = itemsRef.current
    fetchUserCart(liveUser.id)
      .then(async (dbItems) => {
        const stockByKey = new Map<string, number>()
        for (const guest of guestItems) {
          const product =
            (guest.slug ? productBySlug(guest.slug) : undefined) ??
            products.find((p) => p.id === guest.productId)
          if (product) stockByKey.set(guest.key, product.stock)
        }
        const merged = mergeCartItems(dbItems, guestItems, stockByKey)
        setItems(merged)
        try {
          localStorage.removeItem(STORAGE_KEY)
        } catch {
          /* storage unavailable */
        }
        // Persist the merged result to the DB.
        await Promise.allSettled(merged.map((i) => upsertCartItem(liveUser.id, i)))
        if (guestItems.length > 0) toast.success(dict.cart.merged)
      })
      .catch((err) => {
        console.error("[NEXORA] Cart merge failed:", err)
        mergedForUser.current = null
        toast.error(dict.cart.syncError)
      })
      .finally(() => setSyncing(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveUser?.id, catalogLoading])

  const freshStock = useCallback(
    (item: CartItem): number => {
      const product = item.slug ? productBySlug(item.slug) : undefined
      return product ? product.stock : item.stock
    },
    [productBySlug],
  )

  const syncUpsert = useCallback(
    (item: CartItem) => {
      if (!liveUser) return
      upsertCartItem(liveUser.id, item).catch((err) => {
        console.error("[NEXORA] Cart sync failed:", err)
        toast.error(dict.cart.syncError)
      })
    },
    [liveUser, dict.cart.syncError],
  )

  const openCart = useCallback(() => setIsOpen(true), [])
  const closeCart = useCallback(() => setIsOpen(false), [])

  const addItem = useCallback(
    (item: CartItem, quantity = 1): boolean => {
      const stock = freshStock(item)
      const existing = itemsRef.current.find((i) => i.key === item.key)
      const wanted = (existing?.quantity ?? 0) + quantity
      if (wanted > stock) {
        toast.error(`${dict.cart.stockExceeded} (${stock})`)
        return false
      }
      const next: CartItem = {
        ...item,
        stock,
        quantity: wanted,
      }
      setItems((prev) => {
        const found = prev.find((i) => i.key === item.key)
        if (found) {
          return prev.map((i) => (i.key === item.key ? next : i))
        }
        return [...prev, next]
      })
      syncUpsert(next)
      trackAddToCart({
        item_id: item.productId,
        item_name: item.name.en || item.name.ar,
        price: item.price,
        quantity,
      })
      return true
    },
    [freshStock, syncUpsert, dict.cart.stockExceeded],
  )

  const removeItem = useCallback(
    (key: string) => {
      const item = itemsRef.current.find((i) => i.key === key)
      setItems((prev) => prev.filter((i) => i.key !== key))
      if (liveUser && item) {
        deleteCartItem(liveUser.id, item.productId, item.variantKey).catch((err) => {
          console.error("[NEXORA] Cart sync failed:", err)
          toast.error(dict.cart.syncError)
        })
      }
    },
    [liveUser, dict.cart.syncError],
  )

  const updateQuantity = useCallback(
    (key: string, quantity: number) => {
      if (quantity <= 0) {
        removeItem(key)
        return
      }
      const item = itemsRef.current.find((i) => i.key === key)
      if (!item) return
      const stock = freshStock(item)
      let nextQty = quantity
      if (quantity > stock) {
        toast.error(`${dict.cart.stockExceeded} (${stock})`)
        nextQty = stock
      }
      const updated = { ...item, quantity: nextQty, stock }
      setItems((prev) => prev.map((i) => (i.key === key ? updated : i)))
      syncUpsert(updated)
    },
    [freshStock, removeItem, syncUpsert, dict.cart.stockExceeded],
  )

  const clear = useCallback(() => {
    setItems([])
    setAppliedCode(null)
    if (liveUser) {
      clearUserCart(liveUser.id).catch((err) => {
        console.error("[NEXORA] Cart sync failed:", err)
        toast.error(dict.cart.syncError)
      })
    }
  }, [liveUser, dict.cart.syncError])

  const applyDiscount = useCallback(
    (code: string): boolean => {
      const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
      const resolved = resolveDiscount(code, discountCodes, subtotal)
      if (!resolved) {
        toast.error(dict.cart.invalidCode)
        return false
      }
      setAppliedCode(code.trim().toUpperCase())
      toast.success(
        resolved.type === "percent"
          ? `${dict.cart.applied} (${resolved.value}%)`
          : dict.cart.applied,
      )
      return true
    },
    [dict.cart.invalidCode, dict.cart.applied, discountCodes, items],
  )

  const removeDiscount = useCallback(() => setAppliedCode(null), [])

  const value = useMemo<CartContextValue>(() => {
    const resolved = appliedCode
      ? resolveDiscount(
          appliedCode,
          discountCodes,
          items.reduce((sum, i) => sum + i.price * i.quantity, 0),
        )
      : null
    const totals = computeTotals(items, appliedCode, resolved)
    return {
      items,
      count: items.reduce((sum, i) => sum + i.quantity, 0),
      subtotal: totals.subtotal,
      totals,
      appliedCode,
      applyDiscount,
      removeDiscount,
      isOpen,
      openCart,
      closeCart,
      addItem,
      removeItem,
      updateQuantity,
      clear,
      syncing,
    }
  }, [
    items,
    appliedCode,
    discountCodes,
    applyDiscount,
    removeDiscount,
    isOpen,
    openCart,
    closeCart,
    addItem,
    removeItem,
    updateQuantity,
    clear,
    syncing,
  ])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>")
  return ctx
}
