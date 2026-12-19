import { PRODUCTS } from "@/data/catalog"
import type { PlacedOrder } from "@/services/orderService"

/**
 * Demo orders for admin local/demo mode (no Supabase configured yet).
 * Dates are relative to "now" so the 30-day chart always has data.
 * Live mode ignores this file entirely — orders come from the DB.
 */

const DAY = 86_400_000

function daysAgo(n: number, hour = 12): string {
  const d = new Date(Date.now() - n * DAY)
  d.setHours(hour, 15, 0, 0)
  return d.toISOString()
}

function item(slug: string, quantity: number) {
  const product = PRODUCTS.find((p) => p.slug === slug) ?? PRODUCTS[0]
  return {
    productId: product.id,
    name: product.name,
    variantKey: "",
    unitPrice: product.price,
    quantity,
  }
}

type DemoSeed = {
  n: number
  days: number
  status: string
  paymentMethod: "cod" | "online"
  customer: string
  email: string
  phone: string
  governorateSlug: string
  city: string
  items: [string, number][]
  discountCode?: string
}

const SEEDS: DemoSeed[] = [
  { n: 1, days: 0, status: "pending", paymentMethod: "cod", customer: "منى عبد الرحمن", email: "mona@example.com", phone: "01012345678", governorateSlug: "cairo", city: "مدينة نصر", items: [["soundmax-wireless-headphones", 1]] },
  { n: 2, days: 0, status: "pending_payment", paymentMethod: "online", customer: "حسن علي", email: "hassan@example.com", phone: "01123456789", governorateSlug: "alexandria", city: "سموحة", items: [["pulse-smart-watch-ultra", 1], ["aero-pods-pro-earbuds", 2]] },
  { n: 3, days: 0, status: "confirmed", paymentMethod: "cod", customer: "فريدة ناصر", email: "farida@example.com", phone: "01234567890", governorateSlug: "dakahlia", city: "المنصورة", items: [["cotton-cloud-bedding-set", 1]] },
  { n: 4, days: 1, status: "shipped", paymentMethod: "online", customer: "ياسين كامل", email: "yassin@example.com", phone: "01534567890", governorateSlug: "asyut", city: "أسيوط", items: [["velocity-running-sneakers", 1]] },
  { n: 5, days: 2, status: "delivered", paymentMethod: "cod", customer: "نورهان أحمد", email: "nourhan@example.com", phone: "01098765432", governorateSlug: "giza", city: "المهندسين", items: [["noir-essence-perfume", 1], ["glow-vitamin-c-serum", 1]], discountCode: "NEXORA10" },
  { n: 6, days: 3, status: "delivered", paymentMethod: "online", customer: "عمر الشريف", email: "omar@example.com", phone: "01119876543", governorateSlug: "sharqia", city: "الزقازيق", items: [["nova-x15-smartphone", 1]] },
  { n: 7, days: 5, status: "shipped", paymentMethod: "cod", customer: "مريم عادل", email: "mariam@example.com", phone: "01219876543", governorateSlug: "gharbia", city: "طنطا", items: [["velvet-matte-lipstick-trio", 2], ["hydra-botanical-face-cream", 1]] },
  { n: 8, days: 8, status: "delivered", paymentMethod: "cod", customer: "كريم سامي", email: "karim@example.com", phone: "01519876543", governorateSlug: "ismailia", city: "الإسماعيلية", items: [["heritage-automatic-watch", 1]], discountCode: "WELCOME15" },
  { n: 9, days: 11, status: "returned", paymentMethod: "online", customer: "سارة خالد", email: "sara@example.com", phone: "01055551234", governorateSlug: "redsea", city: "الغردقة", items: [["riviera-aviator-sunglasses", 1]] },
  { n: 10, days: 14, status: "delivered", paymentMethod: "cod", customer: "أحمد رضوان", email: "ahmed.r@example.com", phone: "01155551234", governorateSlug: "luxor", city: "الأقصر", items: [["oslo-accent-chair", 1]] },
  { n: 11, days: 18, status: "cancelled", paymentMethod: "cod", customer: "دينا سمير", email: "dina@example.com", phone: "01255551234", governorateSlug: "fayoum", city: "الفيوم", items: [["aurora-desk-lamp", 2]] },
  { n: 12, days: 22, status: "delivered", paymentMethod: "online", customer: "محمد طارق", email: "mohamed.t@example.com", phone: "01555551234", governorateSlug: "portsaid", city: "بورسعيد", items: [["lumina-mirrorless-camera", 1]] },
  { n: 13, days: 26, status: "confirmed", paymentMethod: "cod", customer: "هبة مصطفى", email: "heba@example.com", phone: "01066667654", governorateSlug: "benisuef", city: "بني سويف", items: [["terra-ceramic-vase-set", 2], ["barista-pour-over-set", 1]] },
  { n: 14, days: 29, status: "delivered", paymentMethod: "cod", customer: "منى عبد الرحمن", email: "mona@example.com", phone: "01012345678", governorateSlug: "cairo", city: "مصر الجديدة", items: [["urban-travel-backpack", 1]] },
]

export function buildDemoOrders(): PlacedOrder[] {
  return SEEDS.map((seed) => {
    const items = seed.items.map(([slug, qty]) => item(slug, qty))
    const subtotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0)
    const discountPercent = seed.discountCode === "WELCOME15" ? 15 : seed.discountCode ? 10 : 0
    const discount = Math.round((subtotal * discountPercent) / 100)
    const shippingFee = subtotal - discount >= 500 ? 0 : 40
    return {
      id: `demo-order-${seed.n}`,
      orderNumber: `NX-${100100 + seed.n}`,
      status: seed.status,
      paymentMethod: seed.paymentMethod,
      subtotal,
      discount,
      discountCode: seed.discountCode ?? null,
      shippingFee,
      total: subtotal - discount + shippingFee,
      email: seed.email,
      shippingAddress: {
        fullName: seed.customer,
        phone: seed.phone,
        email: seed.email,
        governorateSlug: seed.governorateSlug,
        city: seed.city,
        addressLine: "شارع الجمهورية، عمارة 12، الدور الثاني",
      },
      items,
      createdAt: daysAgo(seed.days, 9 + seed.n),
    }
  })
}
