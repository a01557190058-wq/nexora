import type { Category, Product, ProductColor } from "@/types/product"

/**
 * Realistic placeholder catalogue.
 * When Supabase is connected (Phase 3+), these helpers keep the same
 * signatures and simply fetch from the `products` / `categories` tables.
 */

const u = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1000&q=80`

const color = (id: string, ar: string, en: string, value: string): ProductColor => ({
  id,
  name: { ar, en },
  value,
})

export const CATEGORIES: Category[] = [
  {
    slug: "electronics",
    name: { ar: "إلكترونيات", en: "Electronics" },
    description: {
      ar: "سماعات وساعات ذكية وأحدث الأجهزة",
      en: "Headphones, smartwatches & latest gadgets",
    },
    image: u("photo-1498049794561-7780e7231661"),
  },
  {
    slug: "fashion",
    name: { ar: "أزياء", en: "Fashion" },
    description: {
      ar: "ملابس وإكسسوارات بأحدث صيحات الموضة",
      en: "Clothing & accessories in the latest trends",
    },
    image: u("photo-1441986300917-64674bd600d8"),
  },
  {
    slug: "home-living",
    name: { ar: "منزل ومعيشة", en: "Home & Living" },
    description: {
      ar: "قطع ديكور وأثاث تُكمل جمال بيتك",
      en: "Décor & furniture that complete your home",
    },
    image: u("photo-1586023492125-27b2c045efd7"),
  },
  {
    slug: "beauty",
    name: { ar: "جمال وعناية", en: "Beauty & Care" },
    description: {
      ar: "عناية بالبشرة ومكياج وعطور أصلية",
      en: "Skincare, makeup & authentic fragrances",
    },
    image: u("photo-1596462502278-27bfdc403348"),
  },
]

export const PRODUCTS: Product[] = [
  // ------------------------------------------------------------- Electronics
  {
    id: "p-headphones",
    slug: "soundmax-wireless-headphones",
    name: {
      ar: "سماعات SoundMax لاسلكية بخاصية إلغاء الضوضاء",
      en: "SoundMax Wireless Noise-Cancelling Headphones",
    },
    description: {
      ar: "ضوضاء أقل، وموسيقى أوضح، وتركيز أطول. سماعات صُممت لتمنحك صوتًا نقيًا أينما كنت — في المواصلات، أو العمل، أو في رحلتك القادمة.",
      en: "Deep active noise cancellation, rich bass and up to 40 hours of battery. Perfect for travel, work and all-day listening.",
    },
    brand: "SoundMax",
    category: "electronics",
    price: 7499,
    compareAtPrice: 9999,
    image: u("photo-1505740420928-5e560c06d30e"),
    images: [
      u("photo-1505740420928-5e560c06d30e"),
      u("photo-1484704849700-f032a568e944"),
      u("photo-1546435770-a3e426bf472b"),
    ],
    rating: 4.8,
    reviewsCount: 842,
    sales: 3200,
    stock: 24,
    colors: [
      color("black", "أسود", "Black", "#111827"),
      color("navy", "كحلي", "Navy", "#1e3a5f"),
      color("silver", "فضي", "Silver", "#c0c6ce"),
    ],
    specs: [
      { label: { ar: "البطارية", en: "Battery" }, value: { ar: "حتى 40 ساعة", en: "Up to 40 hours" } },
      { label: { ar: "الاتصال", en: "Connectivity" }, value: { ar: "Bluetooth 5.3", en: "Bluetooth 5.3" } },
      { label: { ar: "الوزن", en: "Weight" }, value: { ar: "254 غرام", en: "254 g" } },
      { label: { ar: "الضمان", en: "Warranty" }, value: { ar: "سنتان", en: "2 years" } },
    ],
    isBestSeller: true,
    createdAt: "2026-11-02T10:00:00Z",
  },
  {
    id: "p-smartwatch",
    slug: "pulse-smart-watch-ultra",
    name: {
      ar: "ساعة Pulse الذكية Ultra — شاشة AMOLED",
      en: "Pulse Smart Watch Ultra — AMOLED Display",
    },
    description: {
      ar: "صحتك على شاشة واحدة، في كل خطوة. تتبّع دقيق لنبض القلب والنوم والأكسجين، ومكالمات من معصمك دون لمس هاتفك.",
      en: "Complete health tracking for heart rate, sleep and SpO2, Bluetooth calls, and 100 m water resistance with a super-bright display.",
    },
    brand: "Pulse",
    category: "electronics",
    price: 5450,
    compareAtPrice: 6999,
    image: u("photo-1579586337278-3befd40fd17a"),
    images: [
      u("photo-1579586337278-3befd40fd17a"),
      u("photo-1434493789847-2f02dc6ca35d"),
      u("photo-1508685096489-7aacd43bd3b1"),
    ],
    rating: 4.7,
    reviewsCount: 1204,
    sales: 5100,
    stock: 31,
    colors: [
      color("midnight", "أسود ليلي", "Midnight Black", "#1f2937"),
      color("starlight", "بيج نجمي", "Starlight", "#e8dcc8"),
      color("ocean", "أزرق محيط", "Ocean Blue", "#2563eb"),
    ],
    specs: [
      { label: { ar: "الشاشة", en: "Display" }, value: { ar: "AMOLED ‏1.9 بوصة", en: '1.9" AMOLED' } },
      { label: { ar: "البطارية", en: "Battery" }, value: { ar: "حتى 14 يومًا", en: "Up to 14 days" } },
      { label: { ar: "مقاومة الماء", en: "Water resistance" }, value: { ar: "100 متر", en: "100 m" } },
      { label: { ar: "الاستشعار", en: "Sensors" }, value: { ar: "قلب، نوم، أكسجين، GPS", en: "Heart, sleep, SpO2, GPS" } },
    ],
    isBestSeller: true,
    createdAt: "2026-10-18T10:00:00Z",
  },
  {
    id: "p-smartphone",
    slug: "nova-x15-smartphone",
    name: {
      ar: "هاتف Nova X15 — ذاكرة 256GB وكاميرا احترافية",
      en: "Nova X15 Smartphone — 256GB Pro Camera",
    },
    description: {
      ar: "سرعة تشعر بها من أول لمسة. شاشة فائقة السلاسة، وكاميرا تلتقط التفاصيل كما هي، وبطارية تكمّل يومك دون قلق.",
      en: "A buttery-smooth 120 Hz display, stunning 108 MP camera, and 80 W fast charging that hits 50% in minutes.",
    },
    brand: "Nova",
    category: "electronics",
    price: 18499,
    compareAtPrice: 21999,
    image: u("photo-1511707171634-5f897ff02aa9"),
    images: [
      u("photo-1511707171634-5f897ff02aa9"),
      u("photo-1598327105666-5b89351aff97"),
      u("photo-1580910051074-3eb694886505"),
    ],
    rating: 4.6,
    reviewsCount: 389,
    sales: 1750,
    stock: 14,
    sizes: ["128GB", "256GB", "512GB"],
    colors: [
      color("phantom", "أسود فانتوم", "Phantom Black", "#26292e"),
      color("cream", "كريمي", "Cream", "#efe6da"),
      color("mint", "أخضر نعناعي", "Mint", "#9fd8c9"),
    ],
    specs: [
      { label: { ar: "الشاشة", en: "Display" }, value: { ar: "6.7 بوصة — 120Hz", en: '6.7" — 120 Hz' } },
      { label: { ar: "الكاميرا", en: "Camera" }, value: { ar: "108MP + 12MP", en: "108 MP + 12 MP" } },
      { label: { ar: "البطارية", en: "Battery" }, value: { ar: "5000mAh — شحن 80W", en: "5000 mAh — 80 W charging" } },
      { label: { ar: "الضمان", en: "Warranty" }, value: { ar: "سنة", en: "1 year" } },
    ],
    isNew: true,
    createdAt: "2026-11-27T10:00:00Z",
  },
  {
    id: "p-earbuds",
    slug: "aero-pods-pro-earbuds",
    name: {
      ar: "سماعات AeroPods برو اللاسلكية",
      en: "AeroPods Pro Wireless Earbuds",
    },
    description: {
      ar: "صوت كبير بحجم صغير. تجربة استماع غامرة تتنقل معك من التمرين إلى العمل، دون أن تثقل جيبك أو أذنيك.",
      en: "Immersive spatial audio, smart noise cancellation and a wireless charging case. All-day comfort with sweat & splash resistance.",
    },
    brand: "AeroPods",
    category: "electronics",
    price: 1899,
    compareAtPrice: 2499,
    image: u("photo-1590658268037-6bf12165a8df"),
    images: [
      u("photo-1590658268037-6bf12165a8df"),
      u("photo-1606220945770-b5b6c2c55bf1"),
      u("photo-1572569511254-d8f925fe2cbb"),
    ],
    rating: 4.5,
    reviewsCount: 967,
    sales: 4300,
    stock: 42,
    colors: [
      color("white", "أبيض", "White", "#f8fafc"),
      color("black", "أسود", "Black", "#111827"),
    ],
    specs: [
      { label: { ar: "البطارية", en: "Battery" }, value: { ar: "30 ساعة مع العلبة", en: "30 hrs with case" } },
      { label: { ar: "المقاومة", en: "Resistance" }, value: { ar: "IPX5", en: "IPX5" } },
      { label: { ar: "الشحن", en: "Charging" }, value: { ar: "USB-C + لاسلكي", en: "USB-C + wireless" } },
      { label: { ar: "الضمان", en: "Warranty" }, value: { ar: "سنة", en: "1 year" } },
    ],
    isNew: true,
    isBestSeller: true,
    createdAt: "2026-12-01T10:00:00Z",
  },
  {
    id: "p-camera",
    slug: "lumina-mirrorless-camera",
    name: {
      ar: "كاميرا Lumina الاحترافية بدون مرآة",
      en: "Lumina Professional Mirrorless Camera",
    },
    description: {
      ar: "ذكرياتك تستحق وضوحًا سينمائيًا. صور وفيديو احترافي بتفاصيل دقيقة، في كاميرا خفيفة ترافقك أينما ذهبت.",
      en: "24.2 MP sensor, 4K60 video and blazing-fast autofocus to capture every moment in cinematic clarity.",
    },
    brand: "Lumina",
    category: "electronics",
    price: 27450,
    compareAtPrice: null,
    image: u("photo-1526170375885-4d8ecf77b99f"),
    images: [
      u("photo-1526170375885-4d8ecf77b99f"),
      u("photo-1516035069371-29a1b244cc32"),
      u("photo-1502920917128-1aa500764cbd"),
    ],
    rating: 4.8,
    reviewsCount: 178,
    sales: 520,
    stock: 6,
    colors: [
      color("black", "أسود", "Black", "#111827"),
      color("silver", "فضي", "Silver", "#c0c6ce"),
    ],
    specs: [
      { label: { ar: "المستشعر", en: "Sensor" }, value: { ar: "24.2MP APS-C", en: "24.2 MP APS-C" } },
      { label: { ar: "الفيديو", en: "Video" }, value: { ar: "4K / 60fps", en: "4K / 60 fps" } },
      { label: { ar: "التخزين", en: "Storage" }, value: { ar: "بطاقتا SD", en: "Dual SD slots" } },
      { label: { ar: "الضمان", en: "Warranty" }, value: { ar: "سنتان", en: "2 years" } },
    ],
    isNew: true,
    createdAt: "2026-11-20T10:00:00Z",
  },

  // ---------------------------------------------------------------- Fashion
  {
    id: "p-sneakers",
    slug: "velocity-running-sneakers",
    name: {
      ar: "حذاء Nike Velocity الرياضي للجري",
      en: "Nike Velocity Mesh Running Sneakers",
    },
    description: {
      ar: "خفيف على قدمك، وقوي على الطريق. جاهز لجري الصباح ومشاوير اليوم الطويلة، دون أن تشعر بثقله.",
      en: "Lightweight and breathable with cushioned foam sole — built for daily runs and all-day movement without fatigue.",
    },
    brand: "Nike",
    category: "fashion",
    price: 3499,
    compareAtPrice: 4599,
    image: u("photo-1542291026-7eec264c27ff"),
    images: [
      u("photo-1542291026-7eec264c27ff"),
      u("photo-1595950653106-6c9ebd614d3a"),
      u("photo-1560769629-975ec94e6a86"),
    ],
    rating: 4.7,
    reviewsCount: 1530,
    sales: 6200,
    stock: 27,
    sizes: ["40", "41", "42", "43", "44", "45"],
    colors: [
      color("red", "أحمر", "Red", "#dc2626"),
      color("black", "أسود", "Black", "#111827"),
      color("white", "أبيض", "White", "#f8fafc"),
    ],
    specs: [
      { label: { ar: "الخامة العلوية", en: "Upper" }, value: { ar: "شبكي متنفس", en: "Breathable mesh" } },
      { label: { ar: "النعل", en: "Sole" }, value: { ar: "إسفنج EVA ممتص للصدمات", en: "EVA shock-absorbing foam" } },
      { label: { ar: "الوزن", en: "Weight" }, value: { ar: "280 غرام", en: "280 g" } },
      { label: { ar: "الاستخدام", en: "Best for" }, value: { ar: "جري ويومي", en: "Running & casual" } },
    ],
    isBestSeller: true,
    createdAt: "2026-09-14T10:00:00Z",
  },
  {
    id: "p-sunglasses",
    slug: "riviera-aviator-sunglasses",
    name: {
      ar: "نظارة Riviera الشمسية الكلاسيكية",
      en: "Riviera Classic Aviator Sunglasses",
    },
    description: {
      ar: "إطلالة خالدة بحماية كاملة. تصميم كلاسيكي يناسب كل المناسبات، وعدسات تحمي عينيك من وهج الشمس.",
      en: "Polarized UV400 lenses in a feather-light metal frame with a timeless design that suits every look.",
    },
    brand: "Riviera",
    category: "fashion",
    price: 899,
    compareAtPrice: 1499,
    image: u("photo-1572635196237-14b3f281503f"),
    images: [
      u("photo-1572635196237-14b3f281503f"),
      u("photo-1511499767150-a48a237f0083"),
    ],
    rating: 4.4,
    reviewsCount: 321,
    sales: 2100,
    stock: 58,
    colors: [
      color("gold", "ذهبي", "Gold", "#c9a227"),
      color("black", "أسود", "Black", "#111827"),
      color("tortoise", "بني سلحفاة", "Tortoise", "#7c4a21"),
    ],
    specs: [
      { label: { ar: "الحماية", en: "Protection" }, value: { ar: "UV400 مستقطبة", en: "Polarized UV400" } },
      { label: { ar: "الإطار", en: "Frame" }, value: { ar: "معدن خفيف", en: "Lightweight metal" } },
      { label: { ar: "العدسات", en: "Lenses" }, value: { ar: "58 مم", en: "58 mm" } },
      { label: { ar: "الملحقات", en: "Includes" }, value: { ar: "علبة وقماش تنظيف", en: "Case & cleaning cloth" } },
    ],
    isNew: true,
    createdAt: "2026-11-25T10:00:00Z",
  },
  {
    id: "p-backpack",
    slug: "urban-travel-backpack",
    name: {
      ar: "حقيبة Urban للظهر — جيب لابتوب مبطّن",
      en: "Urban Travel Backpack with Padded Laptop Sleeve",
    },
    description: {
      ar: "كل احتياجاتك على ظهرك — بأمان وتنظيم. للدوام والجامعة والسفر القصير، دون التضحية بالراحة أو الشكل.",
      en: "A practical 25 L pack with a padded 15.6\" laptop sleeve, USB charging port and water-resistant fabrics.",
    },
    brand: "Urban",
    category: "fashion",
    price: 1249,
    compareAtPrice: 1799,
    image: u("photo-1553062407-98eeb64c6a62"),
    images: [
      u("photo-1553062407-98eeb64c6a62"),
      u("photo-1548036328-c9fa89d128fa"),
    ],
    rating: 4.6,
    reviewsCount: 654,
    sales: 2900,
    stock: 19,
    colors: [
      color("brown", "بني", "Brown", "#8b5a2b"),
      color("black", "أسود", "Black", "#111827"),
      color("olive", "زيتي", "Olive", "#5b6248"),
    ],
    specs: [
      { label: { ar: "السعة", en: "Capacity" }, value: { ar: "25 لتر", en: "25 L" } },
      { label: { ar: "اللابتوب", en: "Laptop" }, value: { ar: "حتى 15.6 بوصة", en: 'Up to 15.6"' } },
      { label: { ar: "الخامة", en: "Material" }, value: { ar: "بوليستر مقاوم للماء", en: "Water-resistant polyester" } },
      { label: { ar: "الشحن", en: "Charging" }, value: { ar: "منفذ USB خارجي", en: "External USB port" } },
    ],
    createdAt: "2026-10-05T10:00:00Z",
  },
  {
    id: "p-classic-watch",
    slug: "heritage-automatic-watch",
    name: {
      ar: "ساعة Heritage الكلاسيكية الأوتوماتيكية",
      en: "Heritage Classic Automatic Watch",
    },
    description: {
      ar: "أناقة تُورَّث، ولا تُشترى صدفة. ساعة كلاسيكية بتفاصيل مدروسة ترافقك في المناسبات والعمل كل يوم.",
      en: "Swiss automatic movement, scratch-resistant sapphire glass and a premium genuine-leather strap that ages beautifully.",
    },
    brand: "Heritage",
    category: "fashion",
    price: 6899,
    compareAtPrice: 8499,
    image: u("photo-1524592094714-0f0654e20314"),
    images: [
      u("photo-1524592094714-0f0654e20314"),
      u("photo-1523275335684-37898b6baf30"),
      u("photo-1547996160-81dfa63595aa"),
    ],
    rating: 4.9,
    reviewsCount: 412,
    sales: 960,
    stock: 11,
    colors: [
      color("tan", "بني فاتح", "Tan", "#b07d4f"),
      color("black", "أسود", "Black", "#111827"),
    ],
    specs: [
      { label: { ar: "الحركة", en: "Movement" }, value: { ar: "أوتوماتيكية سويسرية", en: "Swiss automatic" } },
      { label: { ar: "الزجاج", en: "Glass" }, value: { ar: "ياقوتي مضاد للخدش", en: "Scratch-resistant sapphire" } },
      { label: { ar: "الحزام", en: "Strap" }, value: { ar: "جلد طبيعي", en: "Genuine leather" } },
      { label: { ar: "المقاومة", en: "Resistance" }, value: { ar: "50 متر", en: "50 m" } },
    ],
    isNew: true,
    createdAt: "2026-11-29T10:00:00Z",
  },
  {
    id: "p-leather-jacket",
    slug: "milano-leather-jacket",
    name: {
      ar: "جاكيت Milano الجلدي الفاخر",
      en: "Milano Premium Leather Jacket",
    },
    description: {
      ar: "حضور يسبقك إلى المكان. جلد طبيعي فاخر وتفصيل رشيق يمنحانك إطلالة واثقة في كل موسم.",
      en: "Luxurious genuine leather with a warm lining and a tailored cut that turns heads in every season.",
    },
    brand: "Milano",
    category: "fashion",
    price: 4299,
    compareAtPrice: 5999,
    image: u("photo-1551028719-00167b16eac5"),
    images: [
      u("photo-1551028719-00167b16eac5"),
      u("photo-1520975954732-35dd22299614"),
    ],
    rating: 4.7,
    reviewsCount: 289,
    sales: 1340,
    stock: 0,
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      color("black", "أسود", "Black", "#171717"),
      color("cognac", "بني كونياك", "Cognac", "#9a5b33"),
    ],
    specs: [
      { label: { ar: "الخامة", en: "Material" }, value: { ar: "جلد طبيعي 100٪", en: "100% genuine leather" } },
      { label: { ar: "البطانة", en: "Lining" }, value: { ar: "فيسكوز دافئ", en: "Warm viscose" } },
      { label: { ar: "الإغلاق", en: "Closure" }, value: { ar: "سحّاب معدني YKK", en: "YKK metal zipper" } },
      { label: { ar: "العناية", en: "Care" }, value: { ar: "تنظيف جاف متخصص", en: "Specialist dry clean" } },
    ],
    createdAt: "2026-10-22T10:00:00Z",
  },

  // ------------------------------------------------------------ Home & Living
  {
    id: "p-lamp",
    slug: "aurora-desk-lamp",
    name: {
      ar: "مصباح Aurora المكتبي القابل للتعتيم",
      en: "Aurora Dimmable Desk Lamp",
    },
    description: {
      ar: "ضوء مريح لعينيك… حيثما تحتاجه. إضاءة دافئة قابلة للتعديل لعملٍ أطول وتركيز أعلى، دون إجهاد بصري.",
      en: "Warm adjustable light with three brightness levels, a flexible metal arm, and a USB port to charge your phone while you work.",
    },
    brand: "Aurora",
    category: "home-living",
    price: 649,
    compareAtPrice: 899,
    image: u("photo-1507473885765-e6ed057f782c"),
    images: [
      u("photo-1507473885765-e6ed057f782c"),
      u("photo-1513506003901-1e6a229e2d15"),
    ],
    rating: 4.6,
    reviewsCount: 203,
    sales: 1180,
    stock: 22,
    colors: [
      color("black", "أسود", "Black", "#111827"),
      color("gold", "ذهبي", "Gold", "#c9a227"),
    ],
    specs: [
      { label: { ar: "الإضاءة", en: "Light" }, value: { ar: "3 درجات دافئة", en: "3 warm levels" } },
      { label: { ar: "الشحن", en: "Charging" }, value: { ar: "منفذ USB مدمج", en: "Built-in USB port" } },
      { label: { ar: "الارتفاع", en: "Height" }, value: { ar: "45 سم قابل للتعديل", en: "45 cm adjustable" } },
      { label: { ar: "الضمان", en: "Warranty" }, value: { ar: "سنة", en: "1 year" } },
    ],
    createdAt: "2026-09-28T10:00:00Z",
  },
  {
    id: "p-chair",
    slug: "oslo-accent-chair",
    name: {
      ar: "كرسي Oslo المريح بقماش الكتان",
      en: "Oslo Linen Accent Chair",
    },
    description: {
      ar: "ركنك المفضل سيصبح أجمل. تصميم اسكندنافي دافئ بخامات مريحة تدوم، وقطعة تجمع العائلة حولها.",
      en: "Premium linen upholstery and a sturdy wooden frame in a warm Scandinavian design — a centerpiece for any corner of your home.",
    },
    brand: "Oslo",
    category: "home-living",
    price: 3899,
    compareAtPrice: 4799,
    image: u("photo-1592078615290-033ee584e267"),
    images: [
      u("photo-1592078615290-033ee584e267"),
      u("photo-1586023492125-27b2c045efd7"),
      u("photo-1506439773649-6e0eb8cfb237"),
    ],
    rating: 4.8,
    reviewsCount: 167,
    sales: 640,
    stock: 7,
    colors: [
      color("gray", "رمادي", "Gray", "#9aa3ab"),
      color("beige", "بيج", "Beige", "#d9c7a7"),
      color("sage", "أخضر مريمي", "Sage", "#a8b5a0"),
    ],
    specs: [
      { label: { ar: "القماش", en: "Fabric" }, value: { ar: "كتان فاخر", en: "Premium linen" } },
      { label: { ar: "الهيكل", en: "Frame" }, value: { ar: "خشب زان متين", en: "Solid beech wood" } },
      { label: { ar: "الأبعاد", en: "Dimensions" }, value: { ar: "78×82×75 سم", en: "78×82×75 cm" } },
      { label: { ar: "التجميع", en: "Assembly" }, value: { ar: "5 دقائق بدون أدوات", en: "5 min, tool-free" } },
    ],
    isBestSeller: true,
    createdAt: "2026-10-30T10:00:00Z",
  },
  {
    id: "p-bedding",
    slug: "cotton-cloud-bedding-set",
    name: {
      ar: "طقم مفروشات Cotton Cloud القطني",
      en: "Cotton Cloud Bedding Set",
    },
    description: {
      ar: "نوم أعمق على قطن مصري فاخر. نعومة تلامس بشرتك من أول ليلة، وألوان ثابتة تبقى جميلة غسلة بعد غسلة.",
      en: "600-thread Egyptian cotton, cloud-soft with colour-fast dyes. Includes a sheet, duvet cover and two pillowcases.",
    },
    brand: "Cotton Cloud",
    category: "home-living",
    price: 1199,
    compareAtPrice: 1699,
    image: u("photo-1522771739844-6a9f6d5f14af"),
    images: [
      u("photo-1522771739844-6a9f6d5f14af"),
      u("photo-1505693416388-ac5ce068fe85"),
    ],
    rating: 4.7,
    reviewsCount: 534,
    sales: 2750,
    stock: 33,
    sizes: ["مفرد", "مزدوج", "كينج"],
    colors: [
      color("white", "أبيض", "White", "#f8fafc"),
      color("sand", "رملي", "Sand", "#d9c7a7"),
      color("gray", "رمادي", "Gray", "#9aa3ab"),
    ],
    specs: [
      { label: { ar: "الخامة", en: "Material" }, value: { ar: "قطن مصري 600 خيط", en: "600-thread Egyptian cotton" } },
      { label: { ar: "المحتويات", en: "Includes" }, value: { ar: "4 قطع", en: "4 pieces" } },
      { label: { ar: "العناية", en: "Care" }, value: { ar: "غسيل آلي 40°", en: "Machine wash 40°" } },
      { label: { ar: "البلد", en: "Origin" }, value: { ar: "صُنع في مصر", en: "Made in Egypt" } },
    ],
    isBestSeller: true,
    createdAt: "2026-09-19T10:00:00Z",
  },
  {
    id: "p-vase-decor",
    slug: "terra-ceramic-vase-set",
    name: {
      ar: "طقم مزهريات Terra الخزفي — 3 قطع",
      en: "Terra Ceramic Vase Trio",
    },
    description: {
      ar: "لمسة هادئة تغيّر شكل المكان. خزف يدوي بألوان ترابية دافئة يضيف حياة لأي ركن في بيتك.",
      en: "Handcrafted stoneware with a natural texture and calm earthy tones — three graduating pieces for warm, cohesive corners.",
    },
    brand: "Terra",
    category: "home-living",
    price: 349,
    compareAtPrice: 499,
    image: u("photo-1578500494198-246f612d3b3d"),
    images: [
      u("photo-1578500494198-246f612d3b3d"),
      u("photo-1485955900006-10f4d324d411"),
    ],
    rating: 4.3,
    reviewsCount: 98,
    sales: 890,
    stock: 47,
    colors: [
      color("clay", "طيني", "Clay", "#b08968"),
      color("cream", "كريمي", "Cream", "#efe6da"),
    ],
    specs: [
      { label: { ar: "الخامة", en: "Material" }, value: { ar: "خزف حجري مطلي", en: "Glazed stoneware" } },
      { label: { ar: "الأحجام", en: "Sizes" }, value: { ar: "20 / 26 / 32 سم", en: "20 / 26 / 32 cm" } },
      { label: { ar: "المقاومة", en: "Waterproof" }, value: { ar: "داخل معزول", en: "Sealed interior" } },
      { label: { ar: "العناية", en: "Care" }, value: { ar: "مسح بقطعة رطبة", en: "Wipe with damp cloth" } },
    ],
    isNew: true,
    createdAt: "2026-12-03T10:00:00Z",
  },
  {
    id: "p-coffee-set",
    slug: "barista-pour-over-set",
    name: {
      ar: "طقم قهوة مختصة Barista — إبريق وفلتر سيراميك",
      en: "Barista Pour-Over Coffee Set",
    },
    description: {
      ar: "قهوة مختصة بطعم المقاهي… في بيتك. طقم تحضير بسيط وأنيق يمنحك كوبك المثالي كل صباح.",
      en: "Café-style specialty coffee at home: glass carafe, reusable ceramic dripper and a wooden measuring spoon.",
    },
    brand: "Barista",
    category: "home-living",
    price: 549,
    compareAtPrice: 749,
    image: u("photo-1495474472287-4d71bcdd2085"),
    images: [
      u("photo-1495474472287-4d71bcdd2085"),
      u("photo-1447933601403-0c6688de566e"),
    ],
    rating: 4.6,
    reviewsCount: 421,
    sales: 1980,
    stock: 26,
    colors: [
      color("amber", "عنبري", "Amber", "#b45309"),
      color("black", "أسود", "Black", "#111827"),
    ],
    specs: [
      { label: { ar: "السعة", en: "Capacity" }, value: { ar: "600 مل", en: "600 ml" } },
      { label: { ar: "الفلتر", en: "Filter" }, value: { ar: "سيراميك قابل لإعادة الاستخدام", en: "Reusable ceramic" } },
      { label: { ar: "الخامة", en: "Material" }, value: { ar: "زجاج بوروسيليكات", en: "Borosilicate glass" } },
      { label: { ar: "الملحقات", en: "Includes" }, value: { ar: "إبريق + ملعقة قياس", en: "Carafe + spoon" } },
    ],
    createdAt: "2026-10-11T10:00:00Z",
  },

  // ------------------------------------------------------------------ Beauty
  {
    id: "p-perfume",
    slug: "noir-essence-perfume",
    name: {
      ar: "عطر Noir Essence — عود وعنبر",
      en: "Noir Essence — Oud & Amber Perfume",
    },
    description: {
      ar: "حضور يبقى في الذاكرة حتى بعد رحيلك. عود فاخر بلمسة عنبر ومسك، لثبات يدوم من الصباح حتى آخر اليوم.",
      en: "A luxurious oud composition touched with amber and musk — 12+ hours of longevity and a presence that lingers.",
    },
    brand: "Noir",
    category: "beauty",
    price: 2150,
    compareAtPrice: 2899,
    image: u("photo-1541643600914-78b084683601"),
    images: [
      u("photo-1541643600914-78b084683601"),
      u("photo-1594035910387-fea47794261f"),
    ],
    rating: 4.8,
    reviewsCount: 726,
    sales: 3400,
    stock: 18,
    sizes: ["50ml", "100ml"],
    colors: [
      color("amber", "عنبري", "Amber", "#92400e"),
      color("noir", "أسود", "Noir", "#171717"),
    ],
    specs: [
      { label: { ar: "العائلة", en: "Family" }, value: { ar: "شرقي — عود", en: "Oriental — oud" } },
      { label: { ar: "النفحات", en: "Notes" }, value: { ar: "عود، عنبر، مسك", en: "Oud, amber, musk" } },
      { label: { ar: "الثبات", en: "Longevity" }, value: { ar: "12+ ساعة", en: "12+ hours" } },
      { label: { ar: "الأصل", en: "Origin" }, value: { ar: "فرنسي أصلي", en: "Authentic French" } },
    ],
    isBestSeller: true,
    createdAt: "2026-10-25T10:00:00Z",
  },
  {
    id: "p-serum",
    slug: "glow-vitamin-c-serum",
    name: {
      ar: "سيروم Glow بفيتامين C المركّز",
      en: "Glow Concentrated Vitamin C Serum",
    },
    description: {
      ar: "إشراقة تلاحظها في المرآة خلال أسابيع. تركيبة مركزة تعمل على توحيد اللون ونضارة البشرة بلطف.",
      en: "15% vitamin C with hyaluronic acid for visible radiance and a more even skin tone within 4 weeks.",
    },
    brand: "Glow",
    category: "beauty",
    price: 425,
    compareAtPrice: 595,
    image: u("photo-1620916566398-39f1143ab7be"),
    images: [
      u("photo-1620916566398-39f1143ab7be"),
      u("photo-1608248543803-ba4f8c70ae0b"),
    ],
    rating: 4.6,
    reviewsCount: 1108,
    sales: 4600,
    stock: 64,
    sizes: ["30ml"],
    specs: [
      { label: { ar: "التركيز", en: "Concentration" }, value: { ar: "فيتامين C ‏15٪", en: "15% vitamin C" } },
      { label: { ar: "الحجم", en: "Volume" }, value: { ar: "30 مل", en: "30 ml" } },
      { label: { ar: "نوع البشرة", en: "Skin type" }, value: { ar: "كل الأنواع", en: "All skin types" } },
      { label: { ar: "الاستخدام", en: "Use" }, value: { ar: "صباحًا ومساءً", en: "AM & PM" } },
    ],
    isNew: true,
    createdAt: "2026-11-15T10:00:00Z",
  },
  {
    id: "p-lipstick",
    slug: "velvet-matte-lipstick-trio",
    name: {
      ar: "ثلاثي أحمر الشفاه Velvet المطفي",
      en: "Velvet Matte Lipstick Trio",
    },
    description: {
      ar: "لون ثابت… وشكل مخملي يدوم. ثلاث درجات أساسية تناسب كل إطلالاتك، من الصباح حتى السهرة.",
      en: "Three iconic shades in a velvet formula that stays 8 hours without drying, enriched with natural oils.",
    },
    brand: "Velvet",
    category: "beauty",
    price: 549,
    compareAtPrice: 799,
    image: u("photo-1586495777744-4413f21062fa"),
    images: [
      u("photo-1586495777744-4413f21062fa"),
      u("photo-1522335789203-aabd1fc54bc9"),
    ],
    rating: 4.5,
    reviewsCount: 932,
    sales: 3900,
    stock: 71,
    colors: [
      color("rouge", "روج", "Rouge", "#b91c1c"),
      color("nude", "نيود", "Nude", "#c08a6d"),
      color("rose", "وردي", "Rose", "#d16a7e"),
    ],
    specs: [
      { label: { ar: "اللمسة", en: "Finish" }, value: { ar: "مطفية مخملية", en: "Velvet matte" } },
      { label: { ar: "الثبات", en: "Wear" }, value: { ar: "8 ساعات", en: "8 hours" } },
      { label: { ar: "الترطيب", en: "Hydration" }, value: { ar: "زيوت طبيعية", en: "Natural oils" } },
      { label: { ar: "الكمية", en: "Count" }, value: { ar: "3 قطع", en: "3 pieces" } },
    ],
    isBestSeller: true,
    createdAt: "2026-09-30T10:00:00Z",
  },
  {
    id: "p-face-cream",
    slug: "hydra-botanical-face-cream",
    name: {
      ar: "كريم Hydra النباتي لترطيب عميق",
      en: "Hydra Botanical Deep-Moisture Cream",
    },
    description: {
      ar: "ترطيب عميق يدوم… دون أي إحساس دهني. بشرتك ناعمة ومشرقة طوال اليوم، بتركيبة خفيفة تمتص بسرعة.",
      en: "48-hour deep moisture with shea butter and aloe — repairs the skin barrier for a healthy glow, never greasy.",
    },
    brand: "Hydra",
    category: "beauty",
    price: 380,
    compareAtPrice: 520,
    image: u("photo-1556228720-195a672e8a03"),
    images: [
      u("photo-1556228720-195a672e8a03"),
      u("photo-1608248543803-ba4f8c70ae0b"),
    ],
    rating: 4.7,
    reviewsCount: 587,
    sales: 2400,
    stock: 52,
    sizes: ["50ml", "100ml"],
    specs: [
      { label: { ar: "المكونات", en: "Key ingredients" }, value: { ar: "شيا وصبار", en: "Shea & aloe" } },
      { label: { ar: "الترطيب", en: "Moisture" }, value: { ar: "48 ساعة", en: "48 hours" } },
      { label: { ar: "نوع البشرة", en: "Skin type" }, value: { ar: "جافة وعادية", en: "Dry & normal" } },
      { label: { ar: "خالٍ من", en: "Free from" }, value: { ar: "البارابين والعطور", en: "Parabens & fragrance" } },
    ],
    createdAt: "2026-10-08T10:00:00Z",
  },
  {
    id: "p-makeup-kit",
    slug: "artist-makeup-brush-kit",
    name: {
      ar: "طقم فرش مكياج Artist الاحترافي — 12 فرشاة",
      en: "Artist Professional Makeup Brush Kit — 12 pcs",
    },
    description: {
      ar: "لمسة محترفة أينما كنتِ. طقم فرش متكامل بنعومة فائقة وجراب سفر أنيق، لإطلالة مثالية كل يوم.",
      en: "12 ultra-soft brushes with elegant wooden handles, plus a chic leather travel case to take them anywhere.",
    },
    brand: "Artist",
    category: "beauty",
    price: 680,
    compareAtPrice: 950,
    image: u("photo-1522335789203-aabd1fc54bc9"),
    images: [
      u("photo-1522335789203-aabd1fc54bc9"),
      u("photo-1596462502278-27bfdc403348"),
    ],
    rating: 4.6,
    reviewsCount: 344,
    sales: 1650,
    stock: 29,
    colors: [
      color("rose-gold", "ذهبي وردي", "Rose Gold", "#e8b4a0"),
      color("black", "أسود", "Black", "#111827"),
    ],
    specs: [
      { label: { ar: "العدد", en: "Count" }, value: { ar: "12 فرشاة", en: "12 brushes" } },
      { label: { ar: "الشعيرات", en: "Bristles" }, value: { ar: "صناعية فائقة النعومة", en: "Ultra-soft synthetics" } },
      { label: { ar: "المقابض", en: "Handles" }, value: { ar: "خشب طبيعي", en: "Natural wood" } },
      { label: { ar: "الجراب", en: "Case" }, value: { ar: "جلد صناعي فاخر", en: "Premium faux leather" } },
    ],
    isNew: true,
    createdAt: "2026-11-08T10:00:00Z",
  },
]

/* Query helpers live in lib/catalog.ts and operate on CatalogContext
   data (Supabase when configured). This module is now only the local
   fallback catalogue + seed source. */

/* ------------------------------------------------------- Benefit bullets
   Short, benefit-led bullets per product (shown on the product page
   under the description). Keys are product slugs. */
export const PRODUCT_BENEFITS: Record<string, { ar: string; en: string }[]> = {
  "soundmax-wireless-headphones": [
    { ar: "عزل ضوضاء نشط فعّال في المواصلات والمكتب", en: "Effective active noise cancellation for commutes and offices" },
    { ar: "بطارية تدوم حتى 40 ساعة بشحنة واحدة", en: "Up to 40 hours of battery on a single charge" },
    { ar: "وسائد مريحة لا تُتعب أذنيك لساعات", en: "Plush cushions that stay comfortable for hours" },
  ],
  "pulse-smart-watch-ultra": [
    { ar: "تتبّع دقيق لنبض القلب والنوم والأكسجين", en: "Accurate heart-rate, sleep and SpO2 tracking" },
    { ar: "بطارية تدوم حتى 14 يومًا", en: "Battery lasts up to 14 days" },
    { ar: "مقاومة للماء حتى 100 متر ومكالمات بلوتوث", en: "100 m water resistance with Bluetooth calls" },
  ],
  "nova-x15-smartphone": [
    { ar: "شاشة 120Hz فائقة السلاسة لكل استخداماتك", en: "Silky-smooth 120 Hz display for everything you do" },
    { ar: "كاميرا 108MP لصور حادة ليلًا ونهارًا", en: "108 MP camera for sharp shots day and night" },
    { ar: "شحن فائق السرعة يصل بك إلى 50٪ في دقائق", en: "Ultra-fast charging — 50% in minutes" },
  ],
  "aero-pods-pro-earbuds": [
    { ar: "إلغاء ضوضاء ذكي يتكيف مع محيطك", en: "Smart noise cancellation that adapts to your surroundings" },
    { ar: "حتى 30 ساعة تشغيل مع علبة الشحن اللاسلكي", en: "Up to 30 hours with the wireless charging case" },
    { ar: "مقاومة للعرق والماء لتناسب تمرينك", en: "Sweat- and splash-resistant for workouts" },
  ],
  "lumina-mirrorless-camera": [
    { ar: "مستشعر 24.2MP بتفاصيل دقيقة وألوان حقيقية", en: "24.2 MP sensor with fine detail and true colours" },
    { ar: "تصوير فيديو 4K بمعدل 60 إطارًا", en: "4K60 video recording" },
    { ar: "تركيز تلقائي فائق السرعة لا يفوّت اللحظة", en: "Blazing-fast autofocus that never misses the moment" },
  ],
  "velocity-running-sneakers": [
    { ar: "نعل إسفنجي يمتص الصدمات ويحمي قدميك", en: "Foam sole that absorbs impact and protects your feet" },
    { ar: "جزء علوي شبكي متنفس يمنع حرارة القدم", en: "Breathable mesh upper keeps feet cool" },
    { ar: "مناسب للجري والمشاوير اليومية الطويلة", en: "Built for runs and long days on your feet" },
  ],
  "riviera-aviator-sunglasses": [
    { ar: "عدسات مستقطبة بحماية UV400 كاملة", en: "Polarized lenses with full UV400 protection" },
    { ar: "إطار معدني خفيف لا يضغط على الأنف", en: "Feather-light frame that won't pinch" },
    { ar: "يأتي مع علبة وقماش تنظيف", en: "Includes a case and cleaning cloth" },
  ],
  "urban-travel-backpack": [
    { ar: "جيب مبطّن يحمي لابتوبك حتى 15.6 بوصة", en: "Padded sleeve protects laptops up to 15.6\"" },
    { ar: "سعة 25 لترًا ومنفذ شحن USB خارجي", en: "25 L capacity with an external USB charging port" },
    { ar: "خامة مقاومة للماء تصمد في يومك الممطر", en: "Water-resistant fabric for rainy days" },
  ],
  "heritage-automatic-watch": [
    { ar: "حركة أوتوماتيكية سويسرية دقيقة", en: "Precise Swiss automatic movement" },
    { ar: "زجاج ياقوتي مقاوم للخدش", en: "Scratch-resistant sapphire glass" },
    { ar: "حزام جلد طبيعي يزداد جمالًا مع الوقت", en: "Genuine leather strap that ages beautifully" },
  ],
  "milano-leather-jacket": [
    { ar: "جلد طبيعي 100٪ بتشطيب فاخر", en: "100% genuine leather with a premium finish" },
    { ar: "بطانة دافئة مريحة لفصل الشتاء", en: "Warm, comfortable lining for winter" },
    { ar: "تفصيل رشيق وسحّاب YKK معدني متين", en: "Tailored fit with a durable YKK metal zip" },
  ],
  "aurora-desk-lamp": [
    { ar: "إضاءة دافئة بثلاث درجات قابلة للتعتيم", en: "Warm light with three dimmable levels" },
    { ar: "ذراع معدني مرن لتوجيه الضوء حيث تحتاجه", en: "Flexible metal arm directs light where you need it" },
    { ar: "منفذ USB مدمج لشحن هاتفك أثناء العمل", en: "Built-in USB port charges your phone while you work" },
  ],
  "oslo-accent-chair": [
    { ar: "قماش كتان فاخر مريح وسهل العناية", en: "Premium linen upholstery that's easy to care for" },
    { ar: "هيكل خشب زان متين يدوم سنوات", en: "Solid beech frame built to last years" },
    { ar: "تجميع في 5 دقائق دون الحاجة لأدوات", en: "Tool-free assembly in 5 minutes" },
  ],
  "cotton-cloud-bedding-set": [
    { ar: "قطن مصري 600 خيط بنعومة فائقة", en: "600-thread Egyptian cotton, exceptionally soft" },
    { ar: "ألوان ثابتة لا تبهت مع الغسيل", en: "Colour-fast dyes that won't fade wash after wash" },
    { ar: "طقم كامل من 4 قطع لسريرٍ مرتب", en: "Complete 4-piece set for a perfectly made bed" },
  ],
  "terra-ceramic-vase-set": [
    { ar: "خزف يدوي بملمس طبيعي دافئ", en: "Handcrafted stoneware with a warm natural texture" },
    { ar: "ثلاث قطع بأحجام متدرجة للتنسيق", en: "Three graduating sizes for easy styling" },
    { ar: "داخل معزول لا يتسرب منه الماء", en: "Sealed interior — no leaks" },
  ],
  "barista-pour-over-set": [
    { ar: "فلتر سيراميك قابل لإعادة الاستخدام", en: "Reusable ceramic filter — no paper filters needed" },
    { ar: "إبريق زجاجي مقاوم للحرارة بسعة 600 مل", en: "Heat-resistant glass carafe, 600 ml" },
    { ar: "تحضير نظيف وبسيط دون ماكينة", en: "Clean, simple brewing without a machine" },
  ],
  "noir-essence-perfume": [
    { ar: "ثبات يدوم أكثر من 12 ساعة", en: "Longevity of 12+ hours" },
    { ar: "فوحان متوازن لا يزعج من حولك", en: "Balanced projection that never overwhelms" },
    { ar: "عطر أصلي مضمون المصدر", en: "Authentic, traceable fragrance" },
  ],
  "glow-vitamin-c-serum": [
    { ar: "فيتامين C مركز بنسبة 15٪", en: "Concentrated 15% vitamin C" },
    { ar: "يعمل على توحيد اللون وتقليل البقع", en: "Visibly evens tone and fades dark spots" },
    { ar: "مناسب لجميع أنواع البشرة", en: "Suitable for all skin types" },
  ],
  "velvet-matte-lipstick-trio": [
    { ar: "ثلاث درجات تناسب كل إطلالاتك", en: "Three shades for every look" },
    { ar: "ثبات حتى 8 ساعات دون جفاف", en: "8-hour wear without drying" },
    { ar: "غني بزيوت طبيعية مرطبة للشفاه", en: "Enriched with natural moisturising oils" },
  ],
  "hydra-botanical-face-cream": [
    { ar: "ترطيب عميق يدوم 48 ساعة", en: "48-hour deep moisture" },
    { ar: "يرمم حاجز البشرة ويمنحها إشراقًا صحيًا", en: "Repairs the skin barrier for a healthy glow" },
    { ar: "خالٍ من البارابين والعطور", en: "Paraben- and fragrance-free" },
  ],
  "artist-makeup-brush-kit": [
    { ar: "12 فرشاة تغطي كل خطوات مكياجك", en: "12 brushes for every step of your routine" },
    { ar: "شعيرات فائقة النعومة لا تخدش البشرة", en: "Ultra-soft bristles gentle on skin" },
    { ar: "جراب سفر جلدي أنيق لحملها معك", en: "Chic leather travel case included" },
  ],
}

export function withProductBenefits(product: Product): Product {
  if (product.benefits?.length) return product
  const benefits = PRODUCT_BENEFITS[product.slug]
  return benefits ? { ...product, benefits } : product
}

/** Popular search terms shown in the header suggestions dropdown. */
export const POPULAR_SEARCHES: { ar: string; en: string }[] = [
  { ar: "سماعات", en: "headphones" },
  { ar: "ساعة ذكية", en: "smart watch" },
  { ar: "عطر", en: "perfume" },
  { ar: "حذاء رياضي", en: "sneakers" },
  { ar: "سيروم", en: "serum" },
  { ar: "كرسي", en: "chair" },
]
