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
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"

import { useAuth } from "@/context/AuthContext"
import { useCatalog } from "@/context/CatalogContext"
import { useLanguage } from "@/context/LanguageContext"
import {
  addWishlistItem,
  fetchUserWishlist,
  removeWishlistItem,
} from "@/services/cartService"
import type { Product } from "@/types/product"

type WishlistContextValue = {
  /** Product ids currently saved. */
  ids: string[]
  count: number
  has: (productId: string) => boolean
  toggle: (product: Product) => void
  remove: (productId: string) => void
  syncing: boolean
}

const WishlistContext = createContext<WishlistContextValue | null>(null)
const STORAGE_KEY = "nexora-wishlist"

function loadLocal(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? (JSON.parse(raw) as unknown) : []
    return Array.isArray(parsed)
      ? parsed.filter((v): v is string => typeof v === "string")
      : []
  } catch {
    return []
  }
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { dict } = useLanguage()
  const { user } = useAuth()
  const { isLive } = useCatalog()
  const navigate = useNavigate()

  const [ids, setIds] = useState<string[]>(loadLocal)
  const [syncing, setSyncing] = useState(false)
  const idsRef = useRef(ids)
  useEffect(() => {
    idsRef.current = ids
  }, [ids])
  const mergedForUser = useRef<string | null>(null)

  const liveUser = isLive && user ? user : null

  /* Guests / local mode: persist locally. */
  useEffect(() => {
    if (liveUser) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
    } catch {
      /* storage unavailable */
    }
  }, [ids, liveUser])

  /* Merge guest wishlist into the DB on login. */
  useEffect(() => {
    if (!liveUser) {
      mergedForUser.current = null
      return
    }
    if (mergedForUser.current === liveUser.id) return
    mergedForUser.current = liveUser.id
    setSyncing(true)
    const guestIds = idsRef.current
    fetchUserWishlist(liveUser.id)
      .then(async (dbIds) => {
        const merged = [...new Set([...dbIds, ...guestIds])]
        setIds(merged)
        try {
          localStorage.removeItem(STORAGE_KEY)
        } catch {
          /* storage unavailable */
        }
        const missing = guestIds.filter((id) => !dbIds.includes(id))
        await Promise.allSettled(
          missing.map((id) => addWishlistItem(liveUser.id, id)),
        )
      })
      .catch((err) => {
        console.error("[NEXORA] Wishlist merge failed:", err)
        mergedForUser.current = null
      })
      .finally(() => setSyncing(false))
  }, [liveUser])

  const has = useCallback((productId: string) => ids.includes(productId), [ids])

  const toggle = useCallback(
    (product: Product) => {
      // Live mode requires an account; guests get a friendly prompt.
      if (isLive && !user) {
        toast(dict.wishlist.loginRequired, {
          description: dict.wishlist.loginRequiredBody,
          action: {
            label: dict.wishlist.loginCta,
            onClick: () => navigate("/login?next=/wishlist"),
          },
        })
        return
      }

      const exists = idsRef.current.includes(product.id)
      setIds((prev) =>
        exists ? prev.filter((id) => id !== product.id) : [...prev, product.id],
      )
      toast.success(exists ? dict.wishlist.removed : dict.wishlist.added)

      if (liveUser) {
        const op = exists
          ? removeWishlistItem(liveUser.id, product.id)
          : addWishlistItem(liveUser.id, product.id)
        op.catch((err) => {
          console.error("[NEXORA] Wishlist sync failed:", err)
          toast.error(dict.cart.syncError)
          // Roll back optimistic update.
          setIds((prev) =>
            exists
              ? [...prev, product.id]
              : prev.filter((id) => id !== product.id),
          )
        })
      }
    },
    [dict, isLive, liveUser, navigate, user],
  )

  const remove = useCallback(
    (productId: string) => {
      setIds((prev) => prev.filter((id) => id !== productId))
      if (liveUser) {
        removeWishlistItem(liveUser.id, productId).catch((err) => {
          console.error("[NEXORA] Wishlist sync failed:", err)
          toast.error(dict.cart.syncError)
        })
      }
    },
    [liveUser, dict.cart.syncError],
  )

  const value = useMemo<WishlistContextValue>(
    () => ({ ids, count: ids.length, has, toggle, remove, syncing }),
    [ids, has, toggle, remove, syncing],
  )

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}

export function useWishlist() {
  const ctx = useContext(WishlistContext)
  if (!ctx) throw new Error("useWishlist must be used inside <WishlistProvider>")
  return ctx
}
