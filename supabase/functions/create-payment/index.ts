// NEXORA — create-payment Edge Function
// ---------------------------------------------------------------------------
// Creates a hosted payment page and returns its redirect URL.
// Provider order: Paymob (Intention API) first, Stripe Checkout as fallback.
// ALL secret keys live here as Supabase secrets — never in frontend code.
//
// Secrets (Supabase Dashboard → Edge Functions → Secrets):
//   SITE_URL                 e.g. https://yourstore.com (or http://localhost:5173)
//   PAYMOB_SECRET_KEY        Paymob secret key (sk_…)
//   PAYMOB_PAYMENT_METHOD_IDS comma-separated ids, e.g. "card,walnut"
//   STRIPE_SECRET_KEY        Stripe secret key (sk_test_… / sk_live_…)
// Optional:
//   PAYMOB_REDIRECT_BASE     default https://accept.paymob.com/online
//
// Deploy: supabase functions deploy create-payment
// ---------------------------------------------------------------------------

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  })
}

// Best-effort per-IP rate limit (20/min). In-memory per isolate — for
// hard limits at scale, back this with Upstash/Redis in production.
const hits = new Map<string, number[]>()
function rateLimited(request: Request): boolean {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("cf-connecting-ip") ||
    "unknown"
  const now = Date.now()
  const windowMs = 60_000
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < windowMs)
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 1000) hits.clear()
  return recent.length > 20
}

type PaymentRequest = {
  orderId?: string
  orderNumber?: string | number
  amount?: number // EGP major units
  currency?: string
  email?: string
  name?: string
  phone?: string
  items?: { name: string; quantity: number; unitPrice?: number }[]
}

async function paymobRedirect(req: PaymentRequest, siteUrl: string): Promise<string> {
  const secret = Deno.env.get("PAYMOB_SECRET_KEY")
  if (!secret) throw new Error("paymob-not-configured")

  const methods = (Deno.env.get("PAYMOB_PAYMENT_METHOD_IDS") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)

  const amountCents = Math.round((req.amount ?? 0) * 100)
  const res = await fetch("https://accept.paymob.com/v1/intentions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: amountCents,
      currency: "EGP",
      payment_methods: methods,
      items: (req.items ?? []).map((i) => ({
        name: i.name,
        amount: Math.round((i.unitPrice ?? 0) * 100),
        quantity: i.quantity,
      })),
      billing_data: {
        first_name: (req.name ?? "customer").split(" ")[0],
        last_name: (req.name ?? "customer").split(" ").slice(1).join(" ") || "customer",
        email: req.email ?? "",
        phone_number: req.phone ?? "",
      },
      redirection_url: `${siteUrl}/checkout/result?payment=success&order=${req.orderNumber ?? req.orderId ?? ""}`,
      notification_url: `${siteUrl}/checkout/result?payment=success&order=${req.orderNumber ?? req.orderId ?? ""}`,
    }),
  })

  if (!res.ok) {
    throw new Error(`paymob-error-${res.status}`)
  }
  const data = await res.json()
  const clientSecret = data.client_secret ?? data.clientSecret
  if (!clientSecret) throw new Error("paymob-no-client-secret")

  const base = Deno.env.get("PAYMOB_REDIRECT_BASE") ?? "https://accept.paymob.com/online"
  return `${base}?clientSecret=${clientSecret}`
}

async function stripeRedirect(req: PaymentRequest, siteUrl: string): Promise<string> {
  const secret = Deno.env.get("STRIPE_SECRET_KEY")
  if (!secret) throw new Error("stripe-not-configured")

  const form = new URLSearchParams()
  form.set("mode", "payment")
  form.set("success_url", `${siteUrl}/checkout/result?payment=success&order=${req.orderNumber ?? req.orderId ?? ""}`)
  form.set("cancel_url", `${siteUrl}/checkout/result?payment=failed&order=${req.orderNumber ?? req.orderId ?? ""}`)
  form.set("customer_email", req.email ?? "")
  form.set("line_items[0][quantity]", "1")
  form.set("line_items[0][price_data][currency]", "egp")
  form.set("line_items[0][price_data][unit_amount]", String(Math.round((req.amount ?? 0) * 100)))
  form.set(
    "line_items[0][price_data][product_data][name]",
    `NEXORA order ${req.orderNumber ?? req.orderId ?? ""}`,
  )
  if (req.orderId) form.set("metadata[order_id]", String(req.orderId))

  const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: form.toString(),
  })

  if (!res.ok) throw new Error(`stripe-error-${res.status}`)
  const data = await res.json()
  if (!data.url) throw new Error("stripe-no-url")
  return data.url as string
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response(null, { headers: corsHeaders })
  if (request.method !== "POST") return json({ error: "method-not-allowed" }, 405)
  if (rateLimited(request)) return json({ error: "rate-limited" }, 429)

  let body: PaymentRequest
  try {
    body = await request.json()
  } catch {
    return json({ error: "invalid-json" }, 400)
  }

  const amount = Number(body.amount ?? 0)
  if (!amount || amount <= 0) return json({ error: "invalid-amount" }, 400)

  const siteUrl = (Deno.env.get("SITE_URL") ?? "http://localhost:5173").replace(/\/$/, "")

  // Paymob first, Stripe fallback.
  try {
    const redirectUrl = await paymobRedirect(body, siteUrl)
    return json({ provider: "paymob", redirectUrl })
  } catch (err) {
    console.error("[create-payment] Paymob failed, trying Stripe:", err)
  }

  try {
    const redirectUrl = await stripeRedirect(body, siteUrl)
    return json({ provider: "stripe", redirectUrl })
  } catch (err) {
    console.error("[create-payment] Stripe failed:", err)
    return json({ error: "payment-not-configured" }, 503)
  }
})
