import { Suspense, useState, type ReactNode } from "react"
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from "react-router-dom"
import {
  BadgePercent,
  Boxes,
  Globe,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Menu,
  Moon,
  Settings,
  ShieldAlert,
  ShoppingBag,
  Store,
  Sun,
  Truck,
  Users,
  type LucideIcon,
} from "lucide-react"
import { toast } from "sonner"

import { Logo } from "@/components/layout/Logo"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/context/AuthContext"
import { useLanguage } from "@/context/LanguageContext"
import { useTheme } from "@/context/ThemeContext"
import { Seo } from "@/components/seo/Seo"
import { cn } from "@/lib/utils"

/**
 * Admin route guard. Live mode: requires a session whose row in the
 * separate `user_roles` table has role='admin' (checked via AuthContext).
 * Demo/local mode (no Supabase keys): renders with a visible banner —
 * there is no auth backend to protect against until keys are added.
 */
export function AdminGuard({ children }: { children: ReactNode }) {
  const { user, loading, isConfigured, isAdmin, roleLoading } = useAuth()
  const { dict } = useLanguage()
  const location = useLocation()

  if (isConfigured && (loading || roleLoading)) {
    return (
      <div className="container-nexora py-12" aria-busy="true">
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    )
  }

  if (isConfigured && !user) {
    return (
      <Navigate
        to={`/login?next=${encodeURIComponent(location.pathname)}`}
        replace
      />
    )
  }

  if (isConfigured && user && !isAdmin) {
    return (
      <section className="container-nexora flex flex-col items-center py-24 text-center">
        <span className="flex size-20 items-center justify-center rounded-full bg-destructive-soft text-destructive">
          <ShieldAlert className="size-10" aria-hidden />
        </span>
        <h1 className="mt-6 text-2xl font-black">{dict.admin.accessDeniedTitle}</h1>
        <p className="mt-3 max-w-md leading-7 text-muted-foreground">
          {dict.admin.accessDeniedBody}
        </p>
        <div className="mt-8 flex gap-3">
          <Button asChild size="lg">
            <Link to="/">{dict.admin.nav.backToStore}</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link to="/login">{dict.admin.goLogin}</Link>
          </Button>
        </div>
      </section>
    )
  }

  return <>{children}</>
}

type NavKey =
  | "overview"
  | "orders"
  | "products"
  | "categories"
  | "customers"
  | "discounts"
  | "shipping"
  | "settings"

const NAV_ITEMS: { to: string; key: NavKey; icon: LucideIcon; end?: boolean }[] = [
  { to: "/admin", key: "overview", icon: LayoutDashboard, end: true },
  { to: "/admin/orders", key: "orders", icon: ShoppingBag },
  { to: "/admin/products", key: "products", icon: Boxes },
  { to: "/admin/categories", key: "categories", icon: LayoutGrid },
  { to: "/admin/customers", key: "customers", icon: Users },
  { to: "/admin/discounts", key: "discounts", icon: BadgePercent },
  { to: "/admin/shipping", key: "shipping", icon: Truck },
  { to: "/admin/settings", key: "settings", icon: Settings },
]

export function AdminLayout() {
  const { dict, locale, toggleLocale, isRTL } = useLanguage()
  const { resolvedTheme, toggleTheme } = useTheme()
  const { user, isConfigured, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  const currentTitle =
    [...NAV_ITEMS]
      .sort((a, b) => b.to.length - a.to.length)
      .find((i) => location.pathname.startsWith(i.to))?.key ?? "overview"

  const handleLogout = async () => {
    await signOut()
    toast.success(dict.auth.loggedOut)
    navigate("/")
  }

  const navList = (onNavigate?: () => void) => (
    <nav aria-label={dict.admin.nav.overview} className="flex flex-col gap-1 p-3">
      {NAV_ITEMS.map(({ to, key, icon: Icon, end }) => (
        <NavLink
          key={key}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              "flex items-center gap-3 rounded-lg border-s-[3px] border-transparent px-3 py-2.5 text-sm font-bold text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isActive &&
                "border-accent bg-primary/10 text-primary dark:bg-primary/20 dark:text-foreground",
            )
          }
        >
          <Icon className="size-5 shrink-0" aria-hidden />
          {dict.admin.nav[key as NavKey]}
        </NavLink>
      ))}
    </nav>
  )

  const iconBtn =
    "flex size-10 items-center justify-center rounded-full text-foreground transition-colors duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"

  return (
    <div className="flex min-h-dvh bg-muted/40 dark:bg-background">
      <Seo
        title={dict.admin.nav[currentTitle as NavKey]}
        description={dict.seoMeta.admin}
        path={location.pathname}
        noindex
      />
      {/* Sidebar — desktop (start side: right in RTL) */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-e border-border bg-card lg:flex">
        <div className="border-b border-border p-5">
          <Logo />
          <p className="mt-2 text-xs font-bold text-muted-foreground">
            {dict.admin.nav.overview} · Admin
          </p>
        </div>
        <div className="flex-1 overflow-y-auto">{navList()}</div>
        <div className="border-t border-border p-3">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-bold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Store className="size-5" aria-hidden />
            {dict.admin.nav.backToStore}
          </Link>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md">
          <div className="flex h-16 items-center gap-2 px-4 sm:px-6">
            <button
              type="button"
              aria-label={dict.a11y.menu}
              onClick={() => setMobileOpen(true)}
              className={cn(iconBtn, "lg:hidden")}
            >
              <Menu className="size-5" aria-hidden />
            </button>
            <h2 className="text-base font-black sm:text-lg">
              {dict.admin.nav[currentTitle as NavKey]}
            </h2>

            <div className="ms-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleLocale}
                aria-label={dict.a11y.language}
                className="flex h-10 items-center gap-1.5 rounded-full px-2.5 text-sm font-extrabold transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Globe className="size-4.5" aria-hidden />
                <span className="font-num text-xs">{locale === "ar" ? "EN" : "عربي"}</span>
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={
                  resolvedTheme === "dark" ? dict.a11y.themeLight : dict.a11y.themeDark
                }
                className={iconBtn}
              >
                {resolvedTheme === "dark" ? (
                  <Sun className="size-5" aria-hidden />
                ) : (
                  <Moon className="size-5" aria-hidden />
                )}
              </button>
              {user?.email && (
                <span
                  className="font-num hidden max-w-44 truncate text-xs font-bold text-muted-foreground xl:block"
                  dir="ltr"
                >
                  {user.email}
                </span>
              )}
              {user && (
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  aria-label={dict.auth.logout}
                  className={iconBtn}
                >
                  <LogOut className="size-5" aria-hidden />
                </button>
              )}
            </div>
          </div>
          {!isConfigured && (
            <p className="bg-accent/15 px-4 py-2 text-xs font-bold text-accent-foreground sm:px-6 dark:text-accent">
              {dict.admin.demoNotice}
            </p>
          )}
        </header>

        <main className="flex-1 p-4 sm:p-6 print:p-0">
          <Suspense
            fallback={
              <div aria-busy="true" className="flex flex-col gap-3">
                <Skeleton className="h-10 w-64 rounded-xl" />
                <Skeleton className="h-80 w-full rounded-2xl" />
              </div>
            }
          >
            <Outlet />
          </Suspense>
        </main>
      </div>

      {/* Mobile sidebar drawer */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side={isRTL ? "right" : "left"} className="p-0">
          <SheetTitle className="sr-only">{dict.admin.nav.overview}</SheetTitle>
          <SheetDescription className="sr-only">{dict.admin.nav.overview}</SheetDescription>
          <div className="border-b border-border p-5">
            <Logo />
          </div>
          <SheetClose asChild>
            <div>{navList(() => setMobileOpen(false))}</div>
          </SheetClose>
          <div className="mt-auto border-t border-border p-3">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-bold text-muted-foreground transition-colors hover:bg-muted"
            >
              <Store className="size-5" aria-hidden />
              {dict.admin.nav.backToStore}
            </Link>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
