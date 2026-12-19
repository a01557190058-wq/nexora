import { useEffect, useMemo, useRef, useState, type FormEvent } from "react"
import { toast } from "sonner"
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom"
import {
  ChevronDown,
  Flame,
  Globe,
  Heart,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Package,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sun,
  TrendingUp,
  User,
  UserPlus,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet"
import { useAuth } from "@/context/AuthContext"
import { useCart } from "@/context/CartContext"
import { useCatalog } from "@/context/CatalogContext"
import { unsplashSrcset } from "@/lib/images"
import { useLanguage } from "@/context/LanguageContext"
import { useTheme } from "@/context/ThemeContext"
import { useWishlist } from "@/context/WishlistContext"
import { POPULAR_SEARCHES } from "@/data/catalog"
import { localeCategoryName, searchProducts } from "@/lib/catalog"
import { cn } from "@/lib/utils"
import { Logo } from "./Logo"

type NavEntry = { to: string; key: "home" | "shop" | "newIn" | "bestSellers" | "offers" | "contact"; end?: boolean }

function useNav(): NavEntry[] {
  return [
    { to: "/", key: "home", end: true },
    { to: "/shop", key: "shop" },
    { to: "/shop?filter=new", key: "newIn" },
    { to: "/shop?filter=best", key: "bestSellers" },
    { to: "/shop?filter=offers", key: "offers" },
    { to: "/contact", key: "contact" },
  ]
}

function SearchForm({ id }: { id: string }) {
  const { dict, locale, egp } = useLanguage()
  const { products, categories } = useCatalog()
  const navigate = useNavigate()
  const location = useLocation()
  const [query, setQuery] = useState("")
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const boxRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Reflect the query when arriving from the search page / suggestions.
  useEffect(() => {
    if (location.pathname === "/search") {
      setQuery(new URLSearchParams(location.search).get("q") ?? "")
    }
  }, [location.pathname, location.search])

  const suggestions = useMemo(
    () => (query.trim() ? searchProducts(products, categories, query, 6) : []),
    [products, categories, query],
  )
  const showPanel = open

  const goToSearch = (q: string) => {
    setOpen(false)
    navigate(q.trim() ? `/search?q=${encodeURIComponent(q.trim())}` : "/search")
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (active >= 0 && suggestions[active]) {
      setOpen(false)
      navigate(`/product/${suggestions[active].slug}`)
      return
    }
    goToSearch(query)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setOpen(false)
      setActive(-1)
    } else if (e.key === "ArrowDown") {
      e.preventDefault()
      setOpen(true)
      setActive((i) => (suggestions.length ? (i + 1) % suggestions.length : -1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActive((i) =>
        suggestions.length ? (i - 1 + suggestions.length) % suggestions.length : -1,
      )
    }
  }

  return (
    <div
      ref={boxRef}
      className="relative w-full"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setOpen(false)
          setActive(-1)
        }
      }}
    >
      <form onSubmit={onSubmit} role="search" className="relative">
        <label htmlFor={id} className="sr-only">
          {dict.a11y.search}
        </label>
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute start-3.5 top-1/2 z-10 size-4.5 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          ref={inputRef}
          id={id}
          type="search"
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={`${id}-suggestions`}
          aria-activedescendant={
            active >= 0 && suggestions[active] ? `${id}-opt-${suggestions[active].id}` : undefined
          }
          value={query}
          autoComplete="off"
          onChange={(e) => {
            setQuery(e.target.value)
            setOpen(true)
            setActive(-1)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder={dict.search.placeholder}
          className="h-11 rounded-full bg-muted/70 ps-11 pe-24 shadow-none focus:bg-background"
        />
        <Button
          type="submit"
          size="sm"
          className="absolute end-1.5 top-1/2 h-8 -translate-y-1/2 rounded-full px-4"
        >
          {dict.search.submit}
        </Button>
      </form>

      {showPanel && (
        <div
          id={`${id}-suggestions`}
          role="listbox"
          className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-lift animate-in fade-in-0 zoom-in-95 duration-150"
        >
          {query.trim() === "" ? (
            <div className="p-3">
              <p className="flex items-center gap-1.5 px-2 pb-2 text-xs font-extrabold text-muted-foreground">
                <Flame className="size-3.5 text-accent" aria-hidden />
                {dict.searchPage.trendingNow}
              </p>
              <div className="flex flex-col">
                {POPULAR_SEARCHES.map((term) => (
                  <button
                    key={term.en}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setQuery(term[locale])
                      inputRef.current?.focus()
                    }}
                    className="flex items-center gap-2.5 rounded-lg px-2 py-2 text-start text-sm font-bold transition-colors duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <TrendingUp className="size-4 text-muted-foreground" aria-hidden />
                    {term[locale]}
                  </button>
                ))}
              </div>
            </div>
          ) : suggestions.length === 0 ? (
            <p className="px-4 py-3.5 text-sm text-muted-foreground">
              {dict.searchPage.typeHint} · {dict.searchPage.noResultsTitle}
            </p>
          ) : (
            <>
              <p className="px-4 pb-1 pt-3 text-xs font-extrabold text-muted-foreground">
                {dict.searchPage.suggestions}
              </p>
              <ul className="max-h-80 overflow-y-auto p-1.5 pt-0">
                {suggestions.map((p, i) => (
                  <li key={p.id}>
                    <Link
                      id={`${id}-opt-${p.id}`}
                      role="option"
                      aria-selected={i === active}
                      to={`/product/${p.slug}`}
                      onMouseEnter={() => setActive(i)}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-2 py-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        i === active ? "bg-muted" : "hover:bg-muted",
                      )}
                    >
                      <img
                        src={p.image}
                        srcSet={unsplashSrcset(p.image, [88, 176])}
                        sizes="44px"
                        width={88}
                        height={88}
                        alt={p.name[locale]}
                        loading="lazy"
                        decoding="async"
                        className="size-11 shrink-0 rounded-lg object-cover"
                      />
                      <span className="min-w-0 flex-1 text-start">
                        <span className="block truncate text-sm font-bold">
                          {p.name[locale]}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {p.brand ? `${p.brand} · ` : ""}
                          {localeCategoryName(p.category, locale, categories)}
                        </span>
                      </span>
                      <span className="font-num shrink-0 text-sm font-extrabold text-primary dark:text-foreground">
                        {egp(p.price)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => goToSearch(query)}
                className="w-full border-t border-border bg-muted/60 px-4 py-2.5 text-center text-sm font-extrabold text-primary transition-colors duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-foreground"
              >
                {dict.searchPage.seeAllResults} “{query.trim()}”
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export function Header() {
  const { dict, locale, toggleLocale, isRTL } = useLanguage()
  const { resolvedTheme, toggleTheme } = useTheme()
  const { count, openCart } = useCart()
  const { user, signOut, isAdmin } = useAuth()
  const { count: wishCount } = useWishlist()
  const navigate = useNavigate()
  const nav = useNav()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = async () => {
    await signOut()
    toast.success(dict.auth.loggedOut)
    navigate("/")
  }

  const iconBtn =
    "relative flex size-10 items-center justify-center rounded-full text-foreground transition-colors duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"

  const go = (to: string) => {
    setMobileOpen(false)
    navigate(to)
  }

  return (
    <header className="sticky top-0 z-40">
      {/* Promo bar */}
      <div className="bg-primary text-primary-foreground">
        <p className="container-nexora flex items-center justify-center py-2 text-center text-xs font-bold sm:text-[13px]">
          {dict.promo}
        </p>
      </div>

      {/* Main bar */}
      <div className="border-b border-border bg-background/90 backdrop-blur-md">
        <div className="container-nexora">
          <div className="flex h-16 items-center gap-2 sm:gap-3 lg:h-[72px]">
            {/* Mobile menu trigger */}
            <button
              type="button"
              aria-label={dict.a11y.menu}
              onClick={() => setMobileOpen(true)}
              className={cn(iconBtn, "lg:hidden")}
            >
              <Menu className="size-5" aria-hidden />
            </button>

            <Logo />

            {/* Search — desktop */}
            <div className="mx-4 hidden flex-1 justify-center lg:mx-8 lg:flex">
              <div className="w-full max-w-xl">
                <SearchForm id="site-search" />
              </div>
            </div>

            <div className="ms-auto flex items-center gap-0.5 sm:gap-1.5">
              {/* Language toggle */}
              <button
                type="button"
                onClick={toggleLocale}
                aria-label={dict.a11y.language}
                className="flex h-10 items-center gap-1.5 rounded-full px-2.5 text-sm font-extrabold transition-colors duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-3"
              >
                <Globe className="size-4.5" aria-hidden />
                <span className="hidden sm:inline">{locale === "ar" ? "EN" : "عربي"}</span>
                <span className="font-num sm:hidden">{locale === "ar" ? "EN" : "ع"}</span>
              </button>

              {/* Theme toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={resolvedTheme === "dark" ? dict.a11y.themeLight : dict.a11y.themeDark}
                className={cn(iconBtn, "hidden min-[400px]:flex")}
              >
                {resolvedTheme === "dark" ? (
                  <Sun className="size-5" aria-hidden />
                ) : (
                  <Moon className="size-5" aria-hidden />
                )}
              </button>

              {/* Wishlist */}
              <Link
                to="/wishlist"
                aria-label={`${dict.a11y.wishlist}${wishCount > 0 ? ` (${wishCount})` : ""}`}
                className={cn(iconBtn, "hidden lg:flex")}
              >
                <Heart className="size-5" aria-hidden />
                {wishCount > 0 && (
                  <Badge
                    variant="accent"
                    className="font-num absolute -end-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] leading-none shadow-soft"
                  >
                    {wishCount}
                  </Badge>
                )}
              </Link>

              {/* Account menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label={dict.a11y.account}
                    className="flex h-10 items-center gap-1 rounded-full px-2 transition-colors duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-2.5"
                  >
                    <User className="size-5" aria-hidden />
                    <span className="hidden text-sm font-bold xl:inline">
                      {dict.account.title}
                    </span>
                    <ChevronDown className="hidden size-3.5 text-muted-foreground xl:block" aria-hidden />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align={isRTL ? "end" : "end"} className="w-56">
                  {user ? (
                    <>
                      <DropdownMenuLabel className="max-w-full">
                        <span className="block truncate font-num" dir="ltr">
                          {user.email}
                        </span>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onSelect={() => navigate("/account/orders")}>
                        <Package aria-hidden /> {dict.account.orders}
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => navigate("/wishlist")}>
                        <Heart aria-hidden /> {dict.account.wishlist}
                      </DropdownMenuItem>
                      {isAdmin && (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onSelect={() => navigate("/admin")}>
                            <ShieldCheck aria-hidden /> {dict.admin.nav.dashboard}
                          </DropdownMenuItem>
                        </>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onSelect={() => void handleLogout()}>
                        <LogOut aria-hidden /> {dict.auth.logout}
                      </DropdownMenuItem>
                    </>
                  ) : (
                    <>
                      <DropdownMenuLabel>{dict.account.welcome}</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onSelect={() => navigate("/login")}>
                        <LogIn aria-hidden /> {dict.account.login}
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => navigate("/register")}>
                        <UserPlus aria-hidden /> {dict.account.register}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onSelect={() => navigate("/account/orders")}>
                        <Package aria-hidden /> {dict.account.orders}
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => navigate("/wishlist")}>
                        <Heart aria-hidden /> {dict.account.wishlist}
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Cart */}
              <button
                type="button"
                onClick={openCart}
                aria-label={`${dict.a11y.cart}${count > 0 ? ` (${count})` : ""}`}
                className={cn(iconBtn, "bg-muted/60 hover:bg-muted")}
              >
                <ShoppingBag className="size-5" aria-hidden />
                {count > 0 && (
                  <Badge
                    variant="accent"
                    className="font-num absolute -end-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] leading-none shadow-soft"
                  >
                    {count}
                  </Badge>
                )}
              </button>
            </div>
          </div>

          {/* Search — mobile row */}
          <div className="pb-3 lg:hidden">
            <SearchForm id="site-search-mobile" />
          </div>

          {/* Category nav — desktop */}
          <nav aria-label={dict.nav.shop} className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {nav.map((item) => (
                <li key={item.key}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      cn(
                        "relative flex items-center px-4 py-3 text-sm font-bold text-muted-foreground transition-colors duration-150 hover:text-primary",
                        "after:absolute after:inset-x-4 after:bottom-0 after:h-0.5 after:rounded-full after:bg-accent after:opacity-0 after:transition-opacity after:duration-200",
                        isActive && "text-primary after:opacity-100",
                      )
                    }
                  >
                    {dict.nav[item.key]}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      {/* Mobile drawer (start side: right in RTL, left in LTR) */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side={isRTL ? "right" : "left"} className="p-0">
          <SheetTitle className="sr-only">{dict.a11y.menu}</SheetTitle>
          <SheetDescription className="sr-only">{dict.a11y.menu}</SheetDescription>
          <div className="border-b border-border p-5">
            <Logo />
          </div>
          <nav aria-label={dict.a11y.menu} className="flex flex-col p-3">
            {nav.map((item) => (
              <SheetClose asChild key={item.key}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      "rounded-lg px-3 py-3 text-base font-bold transition-colors duration-150 hover:bg-muted",
                      isActive && "bg-muted text-primary",
                    )
                  }
                >
                  {dict.nav[item.key]}
                </NavLink>
              </SheetClose>
            ))}
            <div className="my-3 h-px bg-border" />
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false)
                navigate("/wishlist")
              }}
              className="flex items-center gap-2 rounded-lg px-3 py-3 text-base font-bold transition-colors hover:bg-muted"
            >
              <Heart className="size-5" aria-hidden /> {dict.account.wishlist}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false)
                navigate("/account/orders")
              }}
              className="flex items-center gap-2 rounded-lg px-3 py-3 text-base font-bold transition-colors hover:bg-muted"
            >
              <Package className="size-5" aria-hidden /> {dict.account.orders}
            </button>
          </nav>
          <div className="mt-auto flex gap-2 border-t border-border p-4">
            {user ? (
              <>
                <p className="font-num min-w-0 flex-1 truncate self-center text-sm font-bold" dir="ltr">
                  {user.email}
                </p>
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setMobileOpen(false)
                    void handleLogout()
                  }}
                >
                  <LogOut aria-hidden /> {dict.auth.logout}
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" className="flex-1" onClick={() => go("/login")}>
                  <LogIn aria-hidden /> {dict.account.login}
                </Button>
                <Button className="flex-1" onClick={() => go("/register")}>
                  <UserPlus aria-hidden /> {dict.account.register}
                </Button>
              </>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </header>
  )
}
