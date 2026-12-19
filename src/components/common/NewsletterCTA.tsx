import { useState, type FormEvent } from "react"
import { Mail, Send } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useLanguage } from "@/context/LanguageContext"

/** Newsletter signup band — reused on Home and About. */
export function NewsletterCTA() {
  const { dict } = useLanguage()
  const [email, setEmail] = useState("")

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const value = email.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      toast.error(dict.footer.newsletterError)
      return
    }
    toast.success(dict.footer.newsletterSuccess)
    setEmail("")
  }

  return (
    <section className="overflow-hidden rounded-3xl bg-primary text-primary-foreground shadow-lift">
      <div className="flex flex-col items-start gap-6 p-6 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-lg">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-white/15">
            <Mail className="size-6" aria-hidden />
          </span>
          <h2 className="mt-4 text-2xl font-black sm:text-3xl">
            {dict.footer.newsletterTitle}
          </h2>
          <p className="mt-2 text-sm leading-6 text-primary-foreground/80 sm:text-base">
            {dict.footer.newsletterBody}
          </p>
        </div>
        <form onSubmit={onSubmit} className="flex w-full max-w-md gap-2" noValidate>
          <label htmlFor="home-newsletter-email" className="sr-only">
            {dict.footer.newsletterPlaceholder}
          </label>
          <Input
            id="home-newsletter-email"
            type="email"
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={dict.footer.newsletterPlaceholder}
            className="h-12 flex-1 rounded-xl border-transparent bg-background text-foreground shadow-none"
          />
          <Button
            type="submit"
            variant="accent"
            size="lg"
            className="h-12 shrink-0 rounded-xl px-5"
          >
            <Send className="size-4 rtl:-scale-x-100" aria-hidden />
            <span className="hidden sm:inline">{dict.footer.newsletterButton}</span>
          </Button>
        </form>
      </div>
    </section>
  )
}
