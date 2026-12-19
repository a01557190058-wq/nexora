import { Suspense, useEffect } from "react"
import { HelmetProvider } from "react-helmet-async"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useParams,
} from "react-router-dom"

import { Layout } from "@/components/layout/Layout"
import { Skeleton } from "@/components/ui/skeleton"
import { AuthProvider, useAuth } from "@/context/AuthContext"
import { CartProvider } from "@/context/CartContext"
import { CatalogProvider } from "@/context/CatalogContext"
import { LanguageProvider } from "@/context/LanguageContext"
import { ThemeProvider } from "@/context/ThemeContext"
import { StoreSettingsProvider } from "@/context/StoreSettingsContext"
import { initAnalytics, trackPageView } from "@/lib/analytics"
import { WishlistProvider } from "@/context/WishlistContext"
import { AdminGuard } from "@/pages/admin/AdminLayout"
import {
  AboutPage,
  AccountPage,
  AdminCategoriesPage,
  AdminCustomerDetailsPage,
  AdminCustomersPage,
  AdminDiscountsPage,
  AdminLayout,
  AdminOrderDetailsPage,
  AdminOrdersPage,
  AdminOverviewPage,
  AdminProductFormPage,
  AdminProductsPage,
  AdminSettingsPage,
  AdminShippingPage,
  CartPage,
  CategoryPage,
  CheckoutPage,
  ContactPage,
  FaqPage,
  ForgotPasswordPage,
  HomePage,
  LoginPage,
  NotFoundPage,
  OrderSuccessPage,
  PaymentResultPage,
  PrivacyPage,
  ProductPage,
  RegisterPage,
  ResetPasswordPage,
  ReturnsPage,
  SearchPage,
  ShippingPage,
  ShopPage,
  TermsPage,
  WishlistPage,
} from "@/lib/lazyPages"

function CategoryRoute() {
  const { slug } = useParams()
  return <CategoryPage slug={slug ?? ""} />
}

function ProductRoute() {
  const { slug } = useParams()
  return <ProductPage slug={slug ?? ""} />
}

/**
 * Guard for signed-in-only areas. In live mode guests are redirected to
 * login with a `next` return path; in local/demo mode (no Supabase keys)
 * the account page renders with local data so it stays demoable.
 */
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading, isConfigured } = useAuth()
  const location = useLocation()

  if (isConfigured && loading) {
    return (
      <section className="container-nexora py-12" aria-busy="true">
        <Skeleton className="h-64 w-full rounded-2xl" />
      </section>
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
  return <>{children}</>
}

/**
 * Phase 3: catalogue from Supabase (local fallback until configured),
 * full cart (guest localStorage + DB sync/merge on login), wishlist,
 * and auth pages. Checkout/account remain placeholders for the next phase.
 */
function RoutedPages() {
  const location = useLocation()

  // Scroll to top on page navigation (not on in-place query typing).
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior })
    trackPageView(location.pathname)
  }, [location.pathname])

  const shopFilter = new URLSearchParams(location.search).get("filter") ?? ""

  return (
    <Routes location={location}>
      {/* Admin dashboard — own layout (no storefront header/footer) */}
      <Route
        element={
          <AdminGuard>
            <Suspense
              fallback={
                <div className="container-nexora py-12" aria-busy="true">
                  <Skeleton className="h-96 w-full rounded-2xl" />
                </div>
              }
            >
              <AdminLayout />
            </Suspense>
          </AdminGuard>
        }
      >
        <Route path="/admin" element={<AdminOverviewPage />} />
        <Route path="/admin/orders" element={<AdminOrdersPage />} />
        <Route path="/admin/orders/:id" element={<AdminOrderDetailsPage />} />
        <Route path="/admin/products" element={<AdminProductsPage />} />
        <Route path="/admin/products/new" element={<AdminProductFormPage />} />
        <Route path="/admin/products/:id/edit" element={<AdminProductFormPage />} />
        <Route path="/admin/categories" element={<AdminCategoriesPage />} />
        <Route path="/admin/customers" element={<AdminCustomersPage />} />
        <Route path="/admin/customers/:id" element={<AdminCustomerDetailsPage />} />
        <Route path="/admin/discounts" element={<AdminDiscountsPage />} />
        <Route path="/admin/shipping" element={<AdminShippingPage />} />
        <Route path="/admin/settings" element={<AdminSettingsPage />} />
      </Route>

      <Route element={<Layout />}>
        <Route index element={<HomePage />} />

        {/* Catalogue */}
        <Route path="/shop" element={<ShopPage key={shopFilter} />} />
        <Route path="/category/:slug" element={<CategoryRoute />} />
        <Route path="/product/:slug" element={<ProductRoute />} />
        <Route path="/search" element={<SearchPage />} />

        {/* Cart, wishlist & checkout (guest checkout allowed) */}
        <Route path="/cart" element={<CartPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/checkout/result" element={<PaymentResultPage />} />
        <Route path="/order-success/:orderNumber" element={<OrderSuccessPage />} />

        {/* Auth */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* Account — signed-in users only (live mode) */}
        <Route
          path="/account"
          element={
            <ProtectedRoute>
              <AccountPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/account/orders"
          element={
            <ProtectedRoute>
              <AccountPage />
            </ProtectedRoute>
          }
        />
        <Route path="/account/orders/:id" element={<Navigate to="/account/orders" replace />} />

        {/* Content / legal */}
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/shipping" element={<ShippingPage />} />
        <Route path="/returns" element={<ReturnsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
    },
  },
})

export default function App() {
  useEffect(() => {
    initAnalytics()
  }, [])

  return (
    <BrowserRouter>
      <HelmetProvider>
        <QueryClientProvider client={queryClient}>
          <LanguageProvider>
            <ThemeProvider>
              <CatalogProvider>
                <StoreSettingsProvider>
                  <AuthProvider>
                    <WishlistProvider>
                      <CartProvider>
                        <RoutedPages />
                      </CartProvider>
                    </WishlistProvider>
                  </AuthProvider>
                </StoreSettingsProvider>
              </CatalogProvider>
            </ThemeProvider>
          </LanguageProvider>
        </QueryClientProvider>
      </HelmetProvider>
    </BrowserRouter>
  )
}
