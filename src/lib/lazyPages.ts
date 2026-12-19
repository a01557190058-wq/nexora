import { lazy, type ComponentType } from "react"

/**
 * Route-level code splitting: every page is a React.lazy chunk.
 * The same loader functions double as hover-prefetchers
 * (see PrefetchOnHover in Layout) so warming a chunk is free.
 */

type Loader = () => Promise<{ default: ComponentType<any> }>

const load =
  (fn: () => Promise<{ [K: string]: unknown }>, key: string): Loader =>
  async () => {
    const mod = (await fn()) as Record<string, unknown>
    return { default: mod[key] as ComponentType<any> }
  }

export const pageLoaders = {
  home: load(() => import("@/pages/HomePage"), "HomePage"),
  shop: load(() => import("@/pages/ShopPage"), "ShopPage"),
  category: load(() => import("@/pages/ShopPage"), "CategoryPage"),
  product: load(() => import("@/pages/ProductPage"), "ProductPage"),
  search: load(() => import("@/pages/SearchPage"), "SearchPage"),
  cart: load(() => import("@/pages/CartPage"), "CartPage"),
  wishlist: load(() => import("@/pages/WishlistPage"), "WishlistPage"),
  checkout: load(() => import("@/pages/CheckoutPage"), "CheckoutPage"),
  orderSuccess: load(() => import("@/pages/OrderSuccessPage"), "OrderSuccessPage"),
  paymentResult: load(() => import("@/pages/OrderSuccessPage"), "PaymentResultPage"),
  login: load(() => import("@/pages/AuthPages"), "LoginPage"),
  register: load(() => import("@/pages/AuthPages"), "RegisterPage"),
  forgot: load(() => import("@/pages/AuthPages"), "ForgotPasswordPage"),
  reset: load(() => import("@/pages/AuthPages"), "ResetPasswordPage"),
  account: load(() => import("@/pages/AccountPage"), "AccountPage"),
  notFound: load(() => import("@/pages/NotFoundPage"), "NotFoundPage"),
  about: load(() => import("@/pages/StaticPages"), "AboutPage"),
  contact: load(() => import("@/pages/StaticPages"), "ContactPage"),
  faq: load(() => import("@/pages/StaticPages"), "FaqPage"),
  shipping: load(() => import("@/pages/StaticPages"), "ShippingPage"),
  returns: load(() => import("@/pages/StaticPages"), "ReturnsPage"),
  privacy: load(() => import("@/pages/StaticPages"), "PrivacyPage"),
  terms: load(() => import("@/pages/StaticPages"), "TermsPage"),
  adminOverview: load(() => import("@/pages/admin/OverviewPage"), "OverviewPage"),
  adminOrders: load(() => import("@/pages/admin/OrdersPage"), "OrdersPage"),
  adminOrderDetails: load(() => import("@/pages/admin/OrderDetailsPage"), "OrderDetailsPage"),
  adminProducts: load(() => import("@/pages/admin/ProductsAdmin"), "ProductsAdminPage"),
  adminProductForm: load(() => import("@/pages/admin/ProductsAdmin"), "ProductFormPage"),
  adminCategories: load(() => import("@/pages/admin/AdminSections"), "CategoriesAdminPage"),
  adminCustomers: load(() => import("@/pages/admin/AdminSections"), "CustomersAdminPage"),
  adminCustomerDetails: load(() => import("@/pages/admin/AdminSections"), "CustomerDetailsPage"),
  adminDiscounts: load(() => import("@/pages/admin/AdminSections"), "DiscountsAdminPage"),
  adminShipping: load(() => import("@/pages/admin/AdminSections"), "ShippingAdminPage"),
  adminSettings: load(() => import("@/pages/admin/AdminSections"), "SettingsAdminPage"),
  adminLayout: load(() => import("@/pages/admin/AdminLayout"), "AdminLayout"),
} as const

export type PageLoaderKey = keyof typeof pageLoaders

export const HomePage = lazy(pageLoaders.home)
export const ShopPage = lazy(pageLoaders.shop)
export const CategoryPage = lazy(pageLoaders.category)
// CategoryPage receives a slug prop — wrap through App's route component.
export const ProductPage = lazy(pageLoaders.product)
export const SearchPage = lazy(pageLoaders.search)
export const CartPage = lazy(pageLoaders.cart)
export const WishlistPage = lazy(pageLoaders.wishlist)
export const CheckoutPage = lazy(pageLoaders.checkout)
export const OrderSuccessPage = lazy(pageLoaders.orderSuccess)
export const PaymentResultPage = lazy(pageLoaders.paymentResult)
export const LoginPage = lazy(pageLoaders.login)
export const RegisterPage = lazy(pageLoaders.register)
export const ForgotPasswordPage = lazy(pageLoaders.forgot)
export const ResetPasswordPage = lazy(pageLoaders.reset)
export const AccountPage = lazy(pageLoaders.account)
export const NotFoundPage = lazy(pageLoaders.notFound)
export const AboutPage = lazy(pageLoaders.about)
export const ContactPage = lazy(pageLoaders.contact)
export const FaqPage = lazy(pageLoaders.faq)
export const ShippingPage = lazy(pageLoaders.shipping)
export const ReturnsPage = lazy(pageLoaders.returns)
export const PrivacyPage = lazy(pageLoaders.privacy)
export const TermsPage = lazy(pageLoaders.terms)
export const AdminOverviewPage = lazy(pageLoaders.adminOverview)
export const AdminOrdersPage = lazy(pageLoaders.adminOrders)
export const AdminOrderDetailsPage = lazy(pageLoaders.adminOrderDetails)
export const AdminProductsPage = lazy(pageLoaders.adminProducts)
export const AdminProductFormPage = lazy(pageLoaders.adminProductForm)
export const AdminCategoriesPage = lazy(pageLoaders.adminCategories)
export const AdminCustomersPage = lazy(pageLoaders.adminCustomers)
export const AdminCustomerDetailsPage = lazy(pageLoaders.adminCustomerDetails)
export const AdminDiscountsPage = lazy(pageLoaders.adminDiscounts)
export const AdminShippingPage = lazy(pageLoaders.adminShipping)
export const AdminSettingsPage = lazy(pageLoaders.adminSettings)
export const AdminLayout = lazy(pageLoaders.adminLayout)

const prefetched = new Set<string>()

/** Warm a route chunk on link hover/focus (idempotent). */
export function prefetchRoute(pathname: string) {
  const key = routeKeyForPath(pathname)
  if (!key || prefetched.has(key)) return
  prefetched.add(key)
  void pageLoaders[key]()
}

export function routeKeyForPath(pathname: string): PageLoaderKey | null {
  if (pathname === "/") return "home"
  if (pathname === "/shop") return "shop"
  if (pathname.startsWith("/category/")) return "category"
  if (pathname.startsWith("/product/")) return "product"
  if (pathname === "/search") return "search"
  if (pathname === "/cart") return "cart"
  if (pathname === "/wishlist") return "wishlist"
  if (pathname === "/checkout/result") return "paymentResult"
  if (pathname === "/checkout") return "checkout"
  if (pathname.startsWith("/order-success/")) return "orderSuccess"
  if (pathname === "/login") return "login"
  if (pathname === "/register") return "register"
  if (pathname === "/forgot-password") return "forgot"
  if (pathname === "/reset-password") return "reset"
  if (pathname.startsWith("/account")) return "account"
  if (pathname === "/about") return "about"
  if (pathname === "/contact") return "contact"
  if (pathname === "/faq") return "faq"
  if (pathname === "/shipping") return "shipping"
  if (pathname === "/returns") return "returns"
  if (pathname === "/privacy") return "privacy"
  if (pathname === "/terms") return "terms"
  if (pathname === "/admin") return "adminOverview"
  if (pathname.startsWith("/admin/orders/")) return "adminOrderDetails"
  if (pathname === "/admin/orders") return "adminOrders"
  if (pathname === "/admin/products/new") return "adminProductForm"
  if (pathname.startsWith("/admin/products/")) return "adminProductForm"
  if (pathname === "/admin/products") return "adminProducts"
  if (pathname === "/admin/categories") return "adminCategories"
  if (pathname.startsWith("/admin/customers/")) return "adminCustomerDetails"
  if (pathname === "/admin/customers") return "adminCustomers"
  if (pathname === "/admin/discounts") return "adminDiscounts"
  if (pathname === "/admin/shipping") return "adminShipping"
  if (pathname === "/admin/settings") return "adminSettings"
  return "adminLayout" in pageLoaders && pathname.startsWith("/admin") ? "adminOverview" : null
}
