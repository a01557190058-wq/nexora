import { Link } from "react-router-dom"
import { Home, Layers, Store } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/context/LanguageContext"

type PlaceholderPageProps = {
  title: string
  notFound?: boolean
}

/**
 * Phase-1 placeholder shown by every route. Pages are built
 * one-by-one in later phases; routing + layout are final.
 */
export function PlaceholderPage({ title, notFound = false }: PlaceholderPageProps) {
  const { dict } = useLanguage()

  return (
    <section className="container-nexora flex flex-col items-center py-20 text-center sm:py-28">
      <span className="flex size-20 items-center justify-center rounded-2xl bg-primary/10 text-primary dark:bg-primary/20">
        <Layers className="size-10" aria-hidden />
      </span>

      <Badge variant="accent" className="mt-6">
        {notFound ? "404" : dict.placeholder.badge}
      </Badge>

      <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
        {notFound ? dict.placeholder.notFoundTitle : title}
      </h1>
      <p className="mt-3 max-w-md text-base leading-7 text-muted-foreground">
        {notFound ? dict.placeholder.notFoundBody : dict.placeholder.body}
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button asChild size="lg">
          <Link to="/">
            <Home aria-hidden />
            {dict.placeholder.backHome}
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link to="/shop">
            <Store aria-hidden />
            {dict.placeholder.browseShop}
          </Link>
        </Button>
      </div>
    </section>
  )
}
