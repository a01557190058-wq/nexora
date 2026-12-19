import { useState, type FormEvent } from "react"
import { Link } from "react-router-dom"
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Headset,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
  Truck,
  Zap,
} from "lucide-react"
import { toast } from "sonner"

import { NewsletterCTA } from "@/components/common/NewsletterCTA"
import { Breadcrumb } from "@/components/common/Breadcrumb"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Seo } from "@/components/seo/Seo"
import { unsplashSrcset } from "@/lib/images"
import { useLanguage } from "@/context/LanguageContext"
import { faqJsonLd } from "@/lib/seo"
import {
  FAQ_ITEMS,
  PRIVACY_SECTIONS,
  RETURNS_SECTIONS,
  SHIPPING_SECTIONS,
  TERMS_SECTIONS,
  type StaticSection,
} from "@/content/staticPages"
import { useCatalog } from "@/context/CatalogContext"
import { cn } from "@/lib/utils"

/* ------------------------------------------------------------ shared bits */

function PageHero({ title, body }: { title: string; body?: string }) {
  return (
    <div className="border-b border-border bg-muted/50 dark:bg-muted">
      <div className="container-nexora py-10 sm:py-14">
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">{title}</h1>
        {body && (
          <p className="mt-3 max-w-2xl text-base leading-8 text-muted-foreground">
            {body}
          </p>
        )}
      </div>
    </div>
  )
}

function ProseSections({ sections }: { sections: StaticSection[] }) {
  const { locale } = useLanguage()
  return (
    <div className="flex flex-col gap-10">
      {sections.map((section, i) => (
        <section key={i}>
          <h2 className="text-xl font-extrabold sm:text-2xl">
            {section.heading[locale]}
          </h2>
          {section.paragraphs.map((p, j) => (
            <p key={j} className="mt-3 leading-8 text-muted-foreground">
              {p[locale]}
            </p>
          ))}
          {section.bullets && (
            <ul className="mt-4 flex flex-col gap-2.5">
              {section.bullets.map((b, j) => (
                <li
                  key={j}
                  className="flex items-start gap-2.5 leading-7 text-muted-foreground"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent"
                  />
                  {b[locale]}
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  )
}

function LegalLayout({
  title,
  crumbs,
  sections,
  description,
  path,
}: {
  title: string
  crumbs: { label: string; to?: string }[]
  sections: StaticSection[]
  description: string
  path: string
}) {
  return (
    <section className="container-nexora max-w-4xl py-8 sm:py-12">
      <Seo title={title} description={description} path={path} />
      <Breadcrumb items={crumbs} />
      <h1 className="mb-8 text-3xl font-black tracking-tight sm:text-4xl">{title}</h1>
      <ProseSections sections={sections} />
    </section>
  )
}

/* ------------------------------------------------------------------ About */

export function AboutPage() {
  const { dict, locale, isRTL } = useLanguage()
  const { products } = useCatalog()
  const t = dict.aboutPage
  const Arrow = isRTL ? ArrowLeft : ArrowRight

  const stats = [
    { value: "+120K", label: dict.home.statCustomers },
    { value: `+${Math.max(1, products.length) * 250}`, label: dict.home.statProducts },
    { value: "27", label: locale === "ar" ? "محافظة نغطيها" : "Governorates covered" },
    { value: "4.8", label: dict.home.statRating },
  ]

  const values = [
    { icon: ShieldCheck, title: t.valueAuthenticTitle, body: t.valueAuthenticBody },
    { icon: Headset, title: t.valueCustomerTitle, body: t.valueCustomerBody },
    { icon: Zap, title: t.valueSpeedTitle, body: t.valueSpeedBody },
  ]

  return (
    <>
      <Seo title={t.heroTitle} description={dict.seoMeta.about} path="/about" />
      <PageHero title={t.heroTitle} body={t.heroBody} />

      <section className="container-nexora grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2">
        <div className="overflow-hidden rounded-3xl shadow-lift">
          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1100&q=80"
            srcSet={unsplashSrcset(
              "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1100&q=80",
              [640, 900, 1200],
            )}
            sizes="(max-width: 1024px) 100vw, 600px"
            width={1100}
            height={825}
            alt={
              locale === "ar"
                ? "متجر NEXORA — تشكيلة منتجات أصلية مختارة بعناية"
                : "NEXORA store — a carefully curated range of authentic products"
            }
            className="aspect-[4/3] w-full object-cover"
            loading="lazy"
            decoding="async"
          />
        </div>
        <div>
          <Badge variant="accent">{t.missionTitle}</Badge>
          <h2 className="mt-4 text-2xl font-black leading-snug sm:text-3xl">
            {t.missionBody}
          </h2>
          <p className="mt-4 leading-8 text-muted-foreground">{t.heroBody}</p>
          <Button asChild size="lg" className="mt-6 rounded-xl">
            <Link to="/shop">
              {dict.home.shopNow}
              <Arrow aria-hidden />
            </Link>
          </Button>
        </div>
      </section>

      <section className="border-y border-border bg-muted/60 py-12 sm:py-16 dark:bg-muted">
        <div className="container-nexora">
          <div className="mx-auto max-w-xl text-center">
            <h2 className="text-2xl font-black sm:text-3xl">{t.valuesTitle}</h2>
            <p className="mt-2 text-muted-foreground">{t.valuesBody}</p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {values.map(({ icon: Icon, title, body }) => (
              <div
                key={title}
                className="rounded-2xl border border-border bg-card p-6 text-center shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift"
              >
                <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary dark:bg-primary/20">
                  <Icon className="size-7" aria-hidden />
                </span>
                <h3 className="mt-4 text-lg font-extrabold">{title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>

          <h3 className="mt-14 text-center text-xl font-extrabold sm:text-2xl">
            {t.statsTitle}
          </h3>
          <dl className="mx-auto mt-6 grid max-w-3xl grid-cols-2 gap-4 lg:grid-cols-4">
            {stats.map((s) => (
              <div
                key={s.label}
                className="rounded-2xl border border-border bg-card px-4 py-6 text-center shadow-soft"
              >
                <dd className="font-num text-3xl font-black text-primary dark:text-foreground">
                  {s.value}
                </dd>
                <dt className="mt-1 text-sm font-bold text-muted-foreground">{s.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="container-nexora py-12 sm:py-16">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-black sm:text-3xl">{t.ctaTitle}</h2>
          <p className="mt-2 text-muted-foreground">{t.ctaBody}</p>
        </div>
        <NewsletterCTA />
      </section>
    </>
  )
}

/* ---------------------------------------------------------------- Contact */

export function ContactPage() {
  const { dict } = useLanguage()
  const t = dict.contact
  const [form, setForm] = useState({ name: "", email: "", subject: "order", message: "" })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [sending, setSending] = useState(false)

  const set = (key: keyof typeof form) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setErrors((err) => ({ ...err, [key]: "" }))
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (!form.name.trim()) next.name = t.required
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = t.invalidEmail
    if (!form.message.trim()) next.message = t.required
    setErrors(next)
    if (Object.keys(next).length > 0) return
    setSending(true)
    window.setTimeout(() => {
      setSending(false)
      toast.success(`${t.sentTitle} — ${t.sentBody}`)
      setForm({ name: "", email: "", subject: "order", message: "" })
    }, 600)
  }

  const fieldErr = (key: string) =>
    errors[key] ? (
      <p role="alert" className="mt-1.5 text-xs font-bold text-destructive">
        {errors[key]}
      </p>
    ) : null

  const inputCls =
    "h-11 rounded-xl" 

  return (
    <>
      <Seo title={dict.pages.contact} description={dict.seoMeta.contact} path="/contact" />
      <PageHero title={dict.pages.contact} />
      <section className="container-nexora grid gap-10 py-10 sm:py-14 lg:grid-cols-[380px_1fr]">
        {/* Info cards */}
        <div className="flex flex-col gap-4">
          <h2 className="text-lg font-extrabold">{t.infoTitle}</h2>
          {[
            { icon: Phone, label: dict.footer.phone, href: "tel:19999", dir: "ltr" as const },
            { icon: Mail, label: "support@nexora.eg", href: "mailto:support@nexora.eg", dir: "ltr" as const },
            { icon: MapPin, label: dict.footer.address, href: undefined, dir: undefined },
            { icon: Clock, label: t.hours, href: undefined, dir: undefined },
          ].map(({ icon: Icon, label, href, dir }, i) => {
            const inner = (
              <>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary dark:bg-primary/20">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="font-num text-sm font-extrabold" dir={dir}>
                  {label}
                </span>
              </>
            )
            const cls =
              "flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            return href ? (
              <a key={i} href={href} className={cn(cls, "hover:border-primary")}>{inner}</a>
            ) : (
              <div key={i} className={cls}>{inner}</div>
            )
          })}

          <div className="mt-2 flex items-center gap-3 rounded-2xl border border-border bg-muted/60 p-4 dark:bg-muted">
            <Truck className="size-8 shrink-0 text-primary" aria-hidden />
            <p className="text-sm font-bold leading-6">
              {dict.productPage.returnsNote} · {dict.productPage.freeShippingNote}
            </p>
          </div>
        </div>

        {/* Form */}
        <form
          onSubmit={onSubmit}
          noValidate
          className="h-fit rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-7"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="contact-name">{t.name}</Label>
              <Input
                id="contact-name"
                value={form.name}
                onChange={set("name")}
                placeholder={t.namePlaceholder}
                className={cn(inputCls, "mt-2")}
                aria-invalid={!!errors.name}
              />
              {fieldErr("name")}
            </div>
            <div>
              <Label htmlFor="contact-email">{t.email}</Label>
              <Input
                id="contact-email"
                type="email"
                dir="ltr"
                value={form.email}
                onChange={set("email")}
                placeholder="you@example.com"
                className={cn(inputCls, "mt-2")}
                aria-invalid={!!errors.email}
              />
              {fieldErr("email")}
            </div>
          </div>

          <div className="mt-5">
            <Label htmlFor="contact-subject">{t.subject}</Label>
            <select
              id="contact-subject"
              value={form.subject}
              onChange={set("subject")}
              className="mt-2 h-11 w-full cursor-pointer rounded-xl border border-input bg-background px-3.5 text-sm font-bold shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="order">{t.subjectOrder}</option>
              <option value="return">{t.subjectReturn}</option>
              <option value="other">{t.subjectOther}</option>
            </select>
          </div>

          <div className="mt-5">
            <Label htmlFor="contact-message">{t.message}</Label>
            <Textarea
              id="contact-message"
              value={form.message}
              onChange={set("message")}
              placeholder={t.messagePlaceholder}
              rows={5}
              className="mt-2 rounded-xl"
              aria-invalid={!!errors.message}
            />
            {fieldErr("message")}
          </div>

          <Button type="submit" size="lg" className="mt-6 w-full rounded-xl sm:w-auto" disabled={sending}>
            <Send className="size-4 rtl:-scale-x-100" aria-hidden />
            {sending ? t.sending : t.send}
          </Button>
        </form>
      </section>
    </>
  )
}

/* -------------------------------------------------------------------- FAQ */

export function FaqPage() {
  const { dict, locale } = useLanguage()
  return (
    <>
      <Seo
        title={dict.pages.faq}
        description={dict.seoMeta.faq}
        path="/faq"
        jsonLd={faqJsonLd(FAQ_ITEMS, locale)}
      />
      <PageHero title={dict.pages.faq} />
      <section className="container-nexora max-w-3xl py-10 sm:py-14">
        <Accordion type="single" collapsible defaultValue="item-0">
          {FAQ_ITEMS.map((item, i) => (
            <AccordionItem key={i} value={`item-${i}`}>
              <AccordionTrigger>{item.question[locale]}</AccordionTrigger>
              <AccordionContent>{item.answer[locale]}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <div className="mt-10 flex flex-col items-center gap-3 rounded-2xl border border-border bg-muted/60 p-6 text-center dark:bg-muted">
          <p className="font-extrabold">{dict.footer.helpTitle}</p>
          <p className="text-sm text-muted-foreground">
            <span className="font-num font-bold text-foreground">{dict.footer.phone}</span>
            {" · "}
            <span className="font-num">{dict.footer.email}</span>
          </p>
          <Button asChild variant="outline">
            <Link to="/contact">{dict.pages.contact}</Link>
          </Button>
        </div>
      </section>
    </>
  )
}

/* ------------------------------------------------- Shipping / Returns / Legal */

export function ShippingPage() {
  const { dict } = useLanguage()
  return (
    <LegalLayout
      title={dict.pages.shipping}
      description={dict.seoMeta.shipping}
      path="/shipping"
      crumbs={[
        { label: dict.common.home, to: "/" },
        { label: dict.pages.shipping },
      ]}
      sections={SHIPPING_SECTIONS}
    />
  )
}

export function ReturnsPage() {
  const { dict } = useLanguage()
  return (
    <LegalLayout
      title={dict.pages.returns}
      description={dict.seoMeta.returns}
      path="/returns"
      crumbs={[
        { label: dict.common.home, to: "/" },
        { label: dict.pages.returns },
      ]}
      sections={RETURNS_SECTIONS}
    />
  )
}

export function PrivacyPage() {
  const { dict } = useLanguage()
  return (
    <LegalLayout
      title={dict.pages.privacy}
      description={dict.seoMeta.privacy}
      path="/privacy"
      crumbs={[
        { label: dict.common.home, to: "/" },
        { label: dict.pages.privacy },
      ]}
      sections={PRIVACY_SECTIONS}
    />
  )
}

export function TermsPage() {
  const { dict } = useLanguage()
  return (
    <LegalLayout
      title={dict.pages.terms}
      description={dict.seoMeta.terms}
      path="/terms"
      crumbs={[
        { label: dict.common.home, to: "/" },
        { label: dict.pages.terms },
      ]}
      sections={TERMS_SECTIONS}
    />
  )
}
