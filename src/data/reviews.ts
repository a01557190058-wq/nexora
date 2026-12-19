import type { LocalizedText, Review } from "@/types/product"

/**
 * Sample reviews. Products without a dedicated entry fall back to the
 * shared pool in getProductReviews() (data/reviews below).
 */
export const REVIEWS_BY_PRODUCT: Review[] = [
  {
    id: "r-headphones-1",
    productId: "p-headphones",
    author: { ar: "يوسف محمود", en: "Youssef Mahmoud" },
    rating: 5,
    date: "2026-11-20",
    title: { ar: "عزل ضوضاء خرافي", en: "Incredible noise cancelling" },
    body: {
      ar: "بستخدمها في الشغل والمواصلات، الضوضاء اختفت تقريبًا والبطارية فعلًا بتكمل الأسبوع كله. أفضل شراء عملته السنة دي.",
      en: "I use them at work and on my commute — the noise basically disappears and the battery truly lasts the whole week. Best purchase of the year.",
    },
    verified: true,
  },
  {
    id: "r-headphones-2",
    productId: "p-headphones",
    author: { ar: "سارة خالد", en: "Sara Khaled" },
    rating: 5,
    date: "2026-11-08",
    title: { ar: "مريحة جدًا وقيمة ممتازة", en: "Super comfortable, great value" },
    body: {
      ar: "خفيفة ومريحة حتى بعد ساعات طويلة، والصوت نقي والجهير متوازن. التوصيل كان أسرع من المتوقع.",
      en: "Light and comfortable even after long hours, with clean sound and balanced bass. Delivery was faster than expected.",
    },
    verified: true,
  },
  {
    id: "r-smartwatch-1",
    productId: "p-smartwatch",
    author: { ar: "عمر الشريف", en: "Omar El-Sherif" },
    rating: 5,
    date: "2026-12-02",
    title: { ar: "الشاشة رائعة في الشمس", en: "The display is amazing in sunlight" },
    body: {
      ar: "بجري بيها الصبح والشاشة واضحة جدًا تحت الشمس. تتبع النوم دقيق والبطارية عدّت الأسبوعين بسهولة.",
      en: "I run with it in the morning and the screen stays perfectly readable in sunlight. Sleep tracking is accurate and the battery easily passed two weeks.",
    },
    verified: true,
  },
  {
    id: "r-smartwatch-2",
    productId: "p-smartwatch",
    author: { ar: "مريم عادل", en: "Mariam Adel" },
    rating: 4,
    date: "2026-11-17",
    title: { ar: "ممتازة، والتطبيق يحتاج تطوير بسيط", en: "Excellent, app needs minor polish" },
    body: {
      ar: "الساعة نفسها ممتازة في كل حاجة، بس تطبيق الموبايل أحيانًا بيكون بطيء. بشكل عام راضية جدًا عن الشراء.",
      en: "The watch itself is excellent at everything, though the companion app can feel slow at times. Overall very happy with the purchase.",
    },
    verified: true,
  },
  {
    id: "r-sneakers-1",
    productId: "p-sneakers",
    author: { ar: "كريم سامي", en: "Karim Samy" },
    rating: 5,
    date: "2026-11-25",
    title: { ar: "خفيف ومريح من أول يوم", en: "Light and comfy from day one" },
    body: {
      ar: "بمشي بيه طول اليوم في الشغل ومفيش أي إجهاد. المقاس مظبوط بالمللي واللون أجمل من الصور.",
      en: "I wear them all day at work with zero fatigue. Sizing is spot-on and the colour looks even better than the photos.",
    },
    verified: true,
  },
  {
    id: "r-perfume-1",
    productId: "p-perfume",
    author: { ar: "نورهان أحمد", en: "Nourhan Ahmed" },
    rating: 5,
    date: "2026-12-01",
    title: { ar: "ثبات وفوحان أكتر من 12 ساعة", en: "12+ hours of projection" },
    body: {
      ar: "رشّة واحدة الصبح والرائحة ثابتة لآخر اليوم. العود متوازن ومش تقيل. أهديته لنفسي وطلبت واحد تاني لأختي.",
      en: "One spray in the morning and it lasts till night. The oud is balanced, not heavy. I bought one for myself and ordered another for my sister.",
    },
    verified: true,
  },
  {
    id: "r-bedding-1",
    productId: "p-bedding",
    author: { ar: "هبة مصطفى", en: "Heba Mostafa" },
    rating: 5,
    date: "2026-11-12",
    title: { ar: "نعومة السحاب فعلًا", en: "Cloud-soft, truly" },
    body: {
      ar: "القطن المصري باين من أول مرة، وبعد غسلات كتير لسه ناعم ولونه ثابت. طلبت لون تاني خلاص.",
      en: "You can feel the Egyptian cotton from the first touch, and after many washes it's still soft with colours intact. Already ordered a second colour.",
    },
    verified: true,
  },
]

const FALLBACK_POOL: Omit<Review, "productId">[] = [
  {
    id: "pool-1",
    author: { ar: "أحمد رضوان", en: "Ahmed Radwan" },
    rating: 5,
    date: "2026-11-19",
    title: { ar: "جودة ممتازة مقابل السعر", en: "Excellent quality for the price" },
    body: {
      ar: "المنتج وصل في تغليف راقي وبجودة أعلى من توقعاتي. خدمة العملاء ردت عليّ بسرعة قبل الشراء وبعده. أنصح بيه بشدة.",
      en: "Arrived in premium packaging with quality above expectations. Support replied quickly before and after purchase. Highly recommended.",
    },
    verified: true,
  },
  {
    id: "pool-2",
    author: { ar: "دينا سمير", en: "Dina Samir" },
    rating: 4,
    date: "2026-11-05",
    title: { ar: "تجربة شراء راقية", en: "A premium shopping experience" },
    body: {
      ar: "التوصيل كان سريع والمنتج أصلي بالضمان. هطلب تاني من NEXORA بالتأكيد.",
      en: "Fast delivery and an authentic, warrantied product. I'll definitely order from NEXORA again.",
    },
    verified: true,
  },
  {
    id: "pool-3",
    author: { ar: "محمد طارق", en: "Mohamed Tarek" },
    rating: 5,
    date: "2026-10-28",
    title: { ar: "يفوق التوقعات", en: "Exceeds expectations" },
    body: {
      ar: "كنت متردد في الأول، لكن بعد الاستخدام التجربة فاقت توقعاتي في كل التفاصيل.",
      en: "I was hesitant at first, but after using it, the experience exceeded my expectations in every detail.",
    },
    verified: false,
  },
]

export function getProductReviews(product: { id: string; slug: string }): Review[] {
  // Local catalogue keys specific reviews by legacy product id ("p-…");
  // live (Supabase) ids are uuids, so matching also falls back to slug.
  const specific = REVIEWS_BY_PRODUCT.filter(
    (r) => r.productId === product.id || r.productId === product.slug,
  )
  if (specific.length > 0) return specific
  return FALLBACK_POOL.map((r) => ({
    ...r,
    id: `${r.id}-${product.slug}`,
    productId: product.id,
  }))
}

/* ------------------------------------------------------- Home-page reviews */

export type CustomerReview = {
  id: string
  author: LocalizedText
  city: LocalizedText
  rating: number
  product: LocalizedText
  body: LocalizedText
}

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: "c1",
    author: { ar: "منى عبد الرحمن", en: "Mona Abdel Rahman" },
    city: { ar: "القاهرة", en: "Cairo" },
    rating: 5,
    product: { ar: "سماعات SoundMax", en: "SoundMax Headphones" },
    body: {
      ar: "طلبت هدية لوالدتي ووصلت في يومين بتغليف جميل. تجربة شراء راقية من أول دقيقة لآخرها، شكرًا NEXORA.",
      en: "I ordered a gift for my mother and it arrived in two days beautifully packaged. A premium experience from start to finish — thank you, NEXORA.",
    },
  },
  {
    id: "c2",
    author: { ar: "حسن علي", en: "Hassan Ali" },
    city: { ar: "الإسكندرية", en: "Alexandria" },
    rating: 5,
    product: { ar: "ساعة Pulse الذكية", en: "Pulse Smart Watch" },
    body: {
      ar: "أفضل تجربة تسوق إلكتروني في مصر. الأسعار منافسة والدعم رد عليّ في أي وقت. الساعة أصلية بالضمان الرسمي.",
      en: "The best online shopping experience in Egypt. Competitive prices and support that answers anytime. The watch is authentic with official warranty.",
    },
  },
  {
    id: "c3",
    author: { ar: "فريدة ناصر", en: "Farida Nasser" },
    city: { ar: "المنصورة", en: "Mansoura" },
    rating: 4,
    product: { ar: "طقم مفروشات Cotton Cloud", en: "Cotton Cloud Bedding Set" },
    body: {
      ar: "غيّرت رأيي في لون الطقم بعد الطلب، والدعم بدّلّه بدون أي تعقيد. الجودة رائعة والقطن فعلًا فاخر.",
      en: "I changed my mind on the bedding colour after ordering, and support swapped it hassle-free. Quality is wonderful — truly premium cotton.",
    },
  },
  {
    id: "c4",
    author: { ar: "ياسين كامل", en: "Yassin Kamel" },
    city: { ar: "أسيوط", en: "Assiut" },
    rating: 5,
    product: { ar: "حذاء Velocity الرياضي", en: "Velocity Sneakers" },
    body: {
      ar: "الدفع عند الاستلام سهّل عليّ كل حاجة، والحذاء مريح جدًا في المشي الطويل. هكرر التجربة أكيد.",
      en: "Cash on delivery made everything easy, and the sneakers are super comfortable for long walks. I'll definitely shop again.",
    },
  },
]
