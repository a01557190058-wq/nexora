import type { LocalizedText } from "@/types/product"

export type StaticSection = {
  heading: LocalizedText
  paragraphs: LocalizedText[]
  bullets?: LocalizedText[]
}

export type FaqItem = { question: LocalizedText; answer: LocalizedText }

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: { ar: "كم تستغرق مدة التوصيل؟", en: "How long does delivery take?" },
    answer: {
      ar: "القاهرة والجيزة خلال يوم إلى يومين عمل، وباقي المحافظات خلال 2 إلى 4 أيام عمل. نتواصل معك هاتفيًا قبل موعد التوصيل حتى تكون في المنزل لاستلام طلبك.",
      en: "1–2 business days within Cairo and Giza, and 2–4 business days for other governorates. We'll call you before delivery so you're home to receive your order.",
    },
  },
  {
    question: { ar: "ما تكلفة الشحن؟ وهل يوجد شحن مجاني؟", en: "What does shipping cost? Is shipping free?" },
    answer: {
      ar: "الشحن مجاني تمامًا للطلبات التي تتجاوز قيمتها 500 ج.م بعد الخصم. للطلبات الأقل من ذلك، تُحتسب رسوم الشحن حسب محافظتك (من 40 إلى 80 ج.م) وتظهر بوضوح قبل إتمام الشراء — دون أي رسوم خفية.",
      en: "Shipping is completely free on orders over EGP 500 after discount. Below that, the fee depends on your governorate (EGP 40–80) and is shown clearly before checkout — no hidden charges.",
    },
  },
  {
    question: { ar: "ما طرق الدفع المتاحة؟", en: "What payment methods can I use?" },
    answer: {
      ar: "يمكنك الدفع عند الاستلام نقدًا أو بالبطاقة، أو الدفع أونلاين بالبطاقة البنكية أو المحفظة الإلكترونية عبر Paymob. جميع المدفوعات الإلكترونية مشفّرة وآمنة، ولا تمر بيانات بطاقتك عبر خوادمنا.",
      en: "Pay cash or card on delivery, or pay online by bank card or e-wallet via Paymob. All online payments are encrypted and secure, and your card details never pass through our servers.",
    },
  },
  {
    question: { ar: "هل يمكنني الدفع عند الاستلام؟", en: "Can I pay cash on delivery?" },
    answer: {
      ar: "نعم، الدفع عند الاستلام متاح لجميع الطلبات في كل المحافظات. اختره في خطوة الدفع، وادفع للمندوب عند استلام طلبك ومعاينته.",
      en: "Yes, cash on delivery is available on all orders in every governorate. Choose it at the payment step and pay the courier once your order arrives and you've inspected it.",
    },
  },
  {
    question: { ar: "كيف أرجع أو أستبدل منتجًا؟", en: "How do I return or exchange an item?" },
    answer: {
      ar: "لديك 14 يومًا من تاريخ الاستلام للإرجاع أو الاستبدال مجانًا، بشرط أن يكون المنتج بحالته الأصلية مع ملحقاته. تواصل معنا وسيصلك مندوب لاستلامه من باب البيت، ويُردّ المبلغ خلال 3 إلى 5 أيام عمل.",
      en: "You have 14 days from delivery to return or exchange for free, as long as the item is in its original condition with its accessories. Contact us and a courier will collect it from your door; refunds land within 3–5 business days.",
    },
  },
  {
    question: { ar: "كيف أختار مقاسي المناسب؟", en: "How do I choose the right size?" },
    answer: {
      ar: "راجع جدول المقاسات في صفحة المنتج وقارنه بمقاساتك المعتادة. إن كنت بين مقاسين، ننصحك بالمقاس الأكبر للملابس والأحذية المريحة. وإذا لم يناسبك المقاس بعد الاستلام، يمكنك استبداله بمقاس آخر خلال 14 يومًا مجانًا.",
      en: "Check the size guide on the product page and compare it with your usual sizes. Between two sizes? Go for the larger one for clothing and comfortable shoes. If it doesn't fit on arrival, exchange it for another size free within 14 days.",
    },
  },
  {
    question: { ar: "هل يمكنني تغيير المقاس أو اللون بعد الاستلام؟", en: "Can I change the size or colour after delivery?" },
    answer: {
      ar: "بالتأكيد. الاستبدال بمقاس أو لون آخر متاح خلال 14 يومًا من الاستلام، طالما توفرت الكمية، ودون أي رسوم استبدال. تواصل معنا وسنرتّب الاستبدال مع أقرب موعد توصيل يناسبك.",
      en: "Absolutely. Exchanges for a different size or colour are available within 14 days of delivery, subject to stock, with no exchange fees. Contact us and we'll arrange it at your convenience.",
    },
  },
  {
    question: { ar: "هل المنتجات أصلية ومضمونة؟", en: "Are your products authentic and warrantied?" },
    answer: {
      ar: "نعم، جميع منتجاتنا أصلية 100٪ من مصادر معتمدة وبضمان رسمي من الوكيل. وإذا وصلتك قطعة تالفة أو غير مطابقة لوصفها، نستبدلها فورًا أو نردّ ثمنها كاملًا على نفقتنا.",
      en: "Yes — every product is 100% authentic, sourced from authorised distributors and covered by official warranty. If anything arrives damaged or not as described, we replace it immediately or refund you in full, at our expense.",
    },
  },
  {
    question: { ar: "كيف أتتبع طلبي؟", en: "How can I track my order?" },
    answer: {
      ar: "بعد تأكيد طلبك تصلك رسالة SMS وبريد إلكتروني برقم التتبع، ويمكنك متابعة حالة الشحنة لحظة بلحظة من صفحة «طلباتي» في حسابك، أو التواصل معنا في أي وقت لمعرفة آخر تحديث.",
      en: "Once your order is confirmed you'll receive an SMS and an email with your tracking number, and you can follow your shipment live from “My orders” in your account — or ask us anytime for the latest update.",
    },
  },
  {
    question: { ar: "كيف أتواصل مع خدمة العملاء؟", en: "How do I reach customer support?" },
    answer: {
      ar: "اتصل بنا على 19999، أو راسلنا عبر نموذج «تواصل معنا» والبريد الإلكتروني support@nexora.eg. نرد على المكالمات والرسائل بسرعة، ونسعى دائمًا لحل أي مشكلة من أول تواصل.",
      en: "Call us on 19999, or reach us via the Contact page and support@nexora.eg. We reply quickly to calls and messages, and we always aim to solve any issue at first contact.",
    },
  },
]

export const SHIPPING_SECTIONS: StaticSection[] = [
  {
    heading: { ar: "مدة التوصيل", en: "Delivery times" },
    paragraphs: [
      {
        ar: "نعمل مع شركات شحن موثوقة لنوصل طلبك بأسرع ما يمكن إلى أي محافظة في مصر، مع إمكانية تتبع الشحنة خطوة بخطوة حتى باب بيتك.",
        en: "We work with trusted couriers to get your order to any governorate in Egypt as fast as possible, with step-by-step tracking right to your door.",
      },
    ],
    bullets: [
      { ar: "القاهرة والجيزة والقليوبية: من يوم إلى يومين عمل", en: "Cairo, Giza & Qalyubia: 1–2 business days" },
      { ar: "الإسكندرية والدلتا ومدن القناة: من يومين إلى 3 أيام عمل", en: "Alexandria, the Delta & Canal cities: 2–3 business days" },
      { ar: "صعيد مصر والبحر الأحمر وسيناء: من 3 إلى 4 أيام عمل", en: "Upper Egypt, Red Sea & Sinai: 3–4 business days" },
    ],
  },
  {
    heading: { ar: "رسوم الشحن", en: "Shipping fees" },
    paragraphs: [
      {
        ar: "الشحن مجاني بالكامل للطلبات التي تتجاوز قيمتها 500 ج.م بعد الخصم. أما الطلبات الأقل من ذلك، فتُحتسب رسوم الشحن حسب محافظة التوصيل (من 40 إلى 80 ج.م) وتظهر لك بوضوح قبل تأكيد الطلب — دون أي رسوم خفية تظهر لاحقًا.",
        en: "Shipping is completely free on orders over EGP 500 after discount. For smaller orders, the fee depends on your delivery governorate (EGP 40–80) and is shown clearly before you confirm — no hidden fees later.",
      },
    ],
  },
  {
    heading: { ar: "استلام طلبك", en: "Receiving your order" },
    paragraphs: [
      {
        ar: "سنرسل لك رسالة تأكيد فور تجهيز الطلب، ثم يتصل بك مندوب التوصيل قبل الحضور لتنسيق الموعد المناسب. يُرجى معاينة المنتج عند الاستلام، وإبلاغ المندوب فورًا بأي ملحوظة تخص التغليف أو سلامة القطعة.",
        en: "You'll receive a confirmation as soon as your order is packed, then the courier calls ahead to agree on a suitable time. Please inspect your item on delivery and mention any packaging or condition issue to the courier right away.",
      },
    ],
  },
]

export const RETURNS_SECTIONS: StaticSection[] = [
  {
    heading: { ar: "إرجاع واستبدال خلال 14 يومًا", en: "14-day returns & exchanges" },
    paragraphs: [
      {
        ar: "إذا لم يعجبك المنتج لأي سبب — المقاس، اللون، أو لم يكن كما توقعت — يمكنك إرجاعه أو استبداله خلال 14 يومًا من تاريخ الاستلام، مجانًا بالكامل وبدون أسئلة. كل ما نطلبه أن يبقى المنتج بحالته الأصلية مع جميع ملحقاته وتغليفه.",
        en: "If an item doesn't suit you for any reason — size, colour, or it simply wasn't what you expected — you can return or exchange it free within 14 days of delivery, no questions asked. We only ask that it stays in its original condition with all accessories and packaging.",
      },
    ],
  },
  {
    heading: { ar: "خطوات الاسترجاع", en: "How returns work" },
    paragraphs: [],
    bullets: [
      { ar: "تواصل معنا عبر صفحة «تواصل معنا» أو الرقم 19999 مع ذكر رقم طلبك", en: "Contact us via the Contact page or 19999 with your order number" },
      { ar: "نرسل مندوبًا لاستلام المنتج من باب بيتك في الموعد الذي يناسبك", en: "We send a courier to collect the item at a time that suits you" },
      { ar: "بعد فحص المنتج، يُردّ المبلغ إلى وسيلة دفعك خلال 3 إلى 5 أيام عمل", en: "After inspection, your refund goes back to your payment method within 3–5 business days" },
    ],
  },
  {
    heading: { ar: "حالات خاصة", en: "Exceptions" },
    paragraphs: [
      {
        ar: "لأسباب تتعلق بالصحة والسلامة، لا يمكن إرجاع منتجات العناية الشخصية والعطور بعد فتحها — إلا إذا وصلت تالفة أو غير مطابقة لطلبك. أما المنتجات التالفة أثناء الشحن أو التي وصلت خطأ، فتُستبدل أو يُردّ ثمنها كاملًا على نفقتنا دائمًا.",
        en: "For health and safety reasons, opened personal-care items and fragrances can't be returned — unless they arrived damaged or different from your order. Items damaged in transit or delivered incorrectly are always replaced or fully refunded at our expense.",
      },
    ],
  },
]

export const PRIVACY_SECTIONS: StaticSection[] = [
  {
    heading: { ar: "البيانات التي نجمعها", en: "Data we collect" },
    paragraphs: [
      {
        ar: "نجمع فقط البيانات اللازمة لتنفيذ طلباتك وخدمتك بشكل أفضل: الاسم والهاتف والعنوان والبريد الإلكتروني، إضافة إلى بيانات تصفح مجهولة المصدر تساعدنا على تحسين المتجر وتجربة التسوق.",
        en: "We collect only what we need to fulfil your orders and serve you better: name, phone, address and email, plus anonymised browsing data that helps us improve the store and your shopping experience.",
      },
    ],
  },
  {
    heading: { ar: "كيف نستخدم بياناتك", en: "How we use your data" },
    paragraphs: [],
    bullets: [
      { ar: "تجهيز طلباتك وتوصيلها وتحديثك بحالتها أولًا بأول", en: "Preparing and delivering your orders and keeping you updated" },
      { ar: "إرسال عروض وتحديثات مهمة — مع إمكانية إلغاء الاشتراك في أي وقت", en: "Sending offers and important updates — with unsubscribe anytime" },
      { ar: "تحسين الموقع والخدمات بناءً على طريقة استخدامك له", en: "Improving the site and services based on how you use them" },
    ],
  },
  {
    heading: { ar: "حماية بياناتك", en: "How we protect your data" },
    paragraphs: [
      {
        ar: "بيانات الدفع الإلكتروني لا تمر عبر خوادمنا أبدًا، بل تُعالج عبر بوابات دفع معتمدة ومشفّرة بالكامل. كما نحمي حسابك وبياناتك بأحدث تقنيات التشفير وصلاحيات وصول صارمة، ولا نبيع بياناتك لأي طرف ثالث تحت أي ظرف.",
        en: "Online payment data never passes through our servers — it's processed entirely by certified, fully encrypted payment gateways. We also protect your account and data with modern encryption and strict access controls, and we never sell your data to third parties.",
      },
    ],
  },
  {
    heading: { ar: "حقوقك", en: "Your rights" },
    paragraphs: [
      {
        ar: "يمكنك في أي وقت طلب نسخة من بياناتك، أو تصحيحها، أو حذفها نهائيًا، عبر التواصل معنا. سننفذ طلبك خلال أيام عمل قليلة، بما يتوافق مع قانون حماية البيانات المصري وما يضمن لك السيطرة الكاملة على معلوماتك.",
        en: "At any time you can request a copy of your data, correct it, or delete it permanently by contacting us. We'll fulfil your request within a few business days, in line with Egyptian data-protection law — keeping you in full control of your information.",
      },
    ],
  },
]

export const TERMS_SECTIONS: StaticSection[] = [
  {
    heading: { ar: "استخدام المتجر", en: "Using the store" },
    paragraphs: [
      {
        ar: "باستخدامك متجر NEXORA فأنت توافق على هذه الشروط والأحكام. قد نحدّثها من وقت لآخر لمواكبة أي تغييرات، وسنُعلن عن أي تعديل جوهري داخل الموقع قبل دخوله حيز التنفيذ.",
        en: "By using the NEXORA store you agree to these terms and conditions. We may update them from time to time, and any material change will be announced on the site before it takes effect.",
      },
    ],
  },
  {
    heading: { ar: "الطلبات والأسعار", en: "Orders & pricing" },
    paragraphs: [
      {
        ar: "جميع الأسعار بالجنيه المصري وتشمل ضريبة القيمة المضافة. إذا حدث خطأ واضح في السعر أو نفدت كمية منتج بعد طلبك، سنتواصل معك فورًا، ويحق لك إلغاء الطلب واسترداد أي مبلغ دُفع بالكامل.",
        en: "All prices are in Egyptian Pounds and include VAT. If an obvious pricing error occurs or an item sells out after you order, we'll contact you right away, and you may cancel for a full refund of anything paid.",
      },
    ],
  },
  {
    heading: { ar: "الدفع والتوصيل", en: "Payment & delivery" },
    paragraphs: [
      {
        ar: "نوفر الدفع عند الاستلام، والبطاقات البنكية، والمحافظ الإلكترونية. الشحن مجاني للطلبات فوق 500 ج.م بعد الخصم، وتجد تفاصيل المدد والرسوم الكاملة في صفحة «الشحن والتوصيل».",
        en: "We offer cash on delivery, bank cards and e-wallets. Shipping is free over EGP 500 after discount — full timelines and fees are on the Shipping & Delivery page.",
      },
    ],
  },
  {
    heading: { ar: "الإرجاع والضمان", en: "Returns & warranty" },
    paragraphs: [
      {
        ar: "يمكنك إرجاع أو استبدال أي منتج خلال 14 يومًا من الاستلام مجانًا وفق شروط صفحة «الإرجاع والاستبدال». جميع المنتجات مشمولة بضمان الوكيل الرسمي، ولا يؤثر الإرجاع بأي حال على حقوقك في الضمان.",
        en: "You may return or exchange any product free within 14 days of delivery under the Returns & Exchanges policy. All products carry official-agent warranty, and returns never affect your warranty rights.",
      },
    ],
  },
  {
    heading: { ar: "مسؤوليتنا", en: "Our liability" },
    paragraphs: [
      {
        ar: "نبذل قصارى جهدنا لضمان دقة المعلومات والصور والأسعار على الموقع، وتقتصر مسؤوليتنا عند أي خطأ غير مقصود على قيمة المنتج موضوع الطلب. تخضع هذه الشروط لقوانين جمهورية مصر العربية.",
        en: "We do our utmost to keep information, imagery and prices accurate; our liability for any unintentional error is limited to the value of the ordered item. These terms are governed by the laws of the Arab Republic of Egypt.",
      },
    ],
  },
]
