import { useState, type FormEvent, type ReactNode } from "react"
import { Link } from "react-router-dom"
import { Banknote, Mail, MapPin, Phone, Send } from "lucide-react"
import { toast } from "sonner"

import { FacebookIcon, InstagramIcon, TikTokIcon, XIcon, YoutubeIcon } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useLanguage } from "@/context/LanguageContext"
import { useStoreSettings } from "@/context/StoreSettingsContext"
import { Logo } from "./Logo"

/* ---------- Payment marks (text/SVG badges, locale-neutral) ---------- */

function PaymentBadge({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span
      title={label}
      aria-label={label}
      className="flex h-9 items-center justify-center rounded-lg border border-border bg-background px-3 shadow-soft"
    >
      {children}
    </span>
  )
}

function VisaMark() {
  return (
    <span className="font-num text-[13px] font-extrabold italic tracking-wide text-[#1a1f71] dark:text-[#8fa5ff]">
      VISA
    </span>
  )
}

function MastercardMark() {
  return (
    <span className="relative flex items-center" aria-hidden="true">
      <span className="size-5 rounded-full bg-[#eb001b] opacity-90" />
      <span className="-ms-2 size-5 rounded-full bg-[#f79e1b] opacity-90 mix-blend-multiply dark:mix-blend-normal" />
    </span>
  )
}

function FawryMark() {
  return (
    <span className="font-num text-[13px] font-extrabold text-[#ffd200] [text-shadow:0_0_1px_rgb(0_0_0/35%)]">
      Fawry
    </span>
  )
}

function VodafoneMark() {
  return (
    <span className="font-num text-[11px] font-extrabold leading-none text-[#e60000] dark:text-[#ff6b6b]">
      Vodafone
      <span className="block text-[9px] font-bold">Cash</span>
    </span>
  )
}

/* ---------- Footer ---------- */

export function Footer() {
  const { dict, locale } = useLanguage()
  const { settings } = useStoreSettings()
  const SOCIALS = [
    { label: "Facebook", href: settings.socialFacebook, Icon: FacebookIcon },
    { label: "Instagram", href: settings.socialInstagram, Icon: InstagramIcon },
    { label: "X", href: settings.socialX, Icon: XIcon },
    { label: "TikTok", href: settings.socialTiktok, Icon: TikTokIcon },
    { label: "YouTube", href: settings.socialYoutube, Icon: YoutubeIcon },
  ] as const
  const [email, setEmail] = useState("")

  const onSubscribe = (e: FormEvent) => {
    e.preventDefault()
    const value = email.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      toast.error(dict.footer.newsletterError)
      return
    }
    toast.success(dict.footer.newsletterSuccess)
    setEmail("")
  }

  const shopLinks = [
    { to: "/shop?filter=new", label: dict.footer.shopLinks[0] },
    { to: "/shop?filter=best", label: dict.footer.shopLinks[1] },
    { to: "/shop?filter=offers", label: dict.footer.shopLinks[2] },
    { to: "/shop", label: dict.footer.shopLinks[3] },
  ]

  const helpLinks = [
    { to: "/account/orders", label: dict.footer.helpLinks[0] },
    { to: "/shipping", label: dict.footer.helpLinks[1] },
    { to: "/returns", label: dict.footer.helpLinks[2] },
    { to: "/faq", label: dict.footer.helpLinks[3] },
  ]

  const companyLinks = [
    { to: "/about", label: dict.footer.companyLinks[0] },
    { to: "/contact", label: dict.footer.companyLinks[1] },
    { to: "/terms", label: dict.footer.companyLinks[2] },
    { to: "/privacy", label: dict.footer.companyLinks[3] },
  ]

  const linkCls =
    "text-sm text-muted-foreground transition-colors duration-150 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"

  return (
    <footer className="mt-auto border-t border-border bg-muted/60 dark:bg-muted">
      {/* Newsletter */}
      <div className="container-nexora py-10">
        <div className="flex flex-col items-start gap-5 rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-md">
            <h2 className="text-lg font-extrabold sm:text-xl">{dict.footer.newsletterTitle}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{dict.footer.newsletterBody}</p>
          </div>
          <form onSubmit={onSubscribe} className="flex w-full max-w-md gap-2" noValidate>
            <label htmlFor="newsletter-email" className="sr-only">
              {dict.footer.newsletterPlaceholder}
            </label>
            <Input
              id="newsletter-email"
              type="email"
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={dict.footer.newsletterPlaceholder}
              className="h-12 flex-1 rounded-xl"
            />
            <Button type="submit" size="lg" className="shrink-0 rounded-xl">
              <Send className="size-4 rtl:-scale-x-100" aria-hidden />
              <span className="hidden sm:inline">{dict.footer.newsletterButton}</span>
            </Button>
          </form>
        </div>
      </div>

      {/* Link columns */}
      <div className="container-nexora grid grid-cols-2 gap-8 pb-10 md:grid-cols-4 lg:grid-cols-5">
        <div className="col-span-2 md:col-span-4 lg:col-span-2">
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-6 text-muted-foreground">
            {dict.footer.about}
          </p>
          <div className="mt-5 flex items-center gap-2">
            {SOCIALS.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="flex size-10 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-soft transition-colors duration-150 hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Icon className="size-4.5" />
              </a>
            ))}
          </div>
        </div>

        <nav aria-label={dict.footer.shopTitle}>
          <h3 className="mb-3 text-sm font-extrabold">{dict.footer.shopTitle}</h3>
          <ul className="flex flex-col gap-2.5">
            {shopLinks.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className={linkCls}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={dict.footer.helpTitle}>
          <h3 className="mb-3 text-sm font-extrabold">{dict.footer.helpTitle}</h3>
          <ul className="flex flex-col gap-2.5">
            {helpLinks.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className={linkCls}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="col-span-2 sm:col-span-1">
          <h3 className="mb-3 text-sm font-extrabold">{dict.footer.contactTitle}</h3>
          <ul className="flex flex-col gap-2.5 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <MapPin className="size-4 shrink-0 text-primary" aria-hidden />
              {locale === "ar" ? settings.addressAr : settings.addressEn}
            </li>
            <li>
              <a href={`tel:${settings.contactPhone}`} className="flex items-center gap-2 transition-colors hover:text-primary">
                <Phone className="size-4 shrink-0 text-primary" aria-hidden />
                <span className="font-num">{settings.contactPhone}</span>
              </a>
            </li>
            <li>
              <a
                href={`mailto:${settings.contactEmail}`}
                className="flex items-center gap-2 transition-colors hover:text-primary"
              >
                <Mail className="size-4 shrink-0 text-primary" aria-hidden />
                <span className="font-num">{settings.contactEmail}</span>
              </a>
            </li>
          </ul>

          <h3 className="mb-3 mt-6 text-sm font-extrabold">{dict.footer.companyTitle}</h3>
          <ul className="flex flex-col gap-2.5">
            {companyLinks.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className={linkCls}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Payments + legal */}
      <div className="border-t border-border bg-background/70">
        <div className="container-nexora flex flex-col items-center gap-4 py-5 lg:flex-row lg:justify-between">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="me-1 text-xs font-bold text-muted-foreground">
              {dict.footer.paymentsTitle}
            </span>
            <PaymentBadge label="Visa"><VisaMark /></PaymentBadge>
            <PaymentBadge label="Mastercard"><MastercardMark /></PaymentBadge>
            <PaymentBadge label="Fawry"><FawryMark /></PaymentBadge>
            <PaymentBadge label="Vodafone Cash"><VodafoneMark /></PaymentBadge>
            <PaymentBadge label={dict.footer.cashOnDelivery}>
              <span className="flex items-center gap-1.5 text-xs font-extrabold text-success">
                <Banknote className="size-4" aria-hidden />
                {dict.footer.cashOnDelivery}
              </span>
            </PaymentBadge>
          </div>
          <p className="text-center text-xs text-muted-foreground lg:text-end">
            {dict.footer.pricesNote}
          </p>
        </div>

        <div className="border-t border-border">
          <div className="container-nexora flex flex-col items-center justify-between gap-3 py-4 text-xs text-muted-foreground sm:flex-row">
            <p>{dict.footer.rights}</p>
            <nav aria-label="Legal" className="flex items-center gap-4">
              <Link to="/terms" className={linkCls}>{dict.footer.terms}</Link>
              <Link to="/privacy" className={linkCls}>{dict.footer.privacy}</Link>
              <Link to="/shipping" className={linkCls}>{dict.footer.shipping}</Link>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  )
}
