// NEXORA — send-order-confirmation Edge Function
// ---------------------------------------------------------------------------
// Sends the order-confirmation email via Resend (https://resend.com).
// Secrets (Supabase Dashboard → Edge Functions → Secrets):
//   RESEND_API_KEY     re_…
//   ORDER_FROM_EMAIL   e.g. orders@nexora.eg (must be a verified Resend domain)
// If RESEND_API_KEY is missing the function returns { sent: false } without
// failing the checkout flow.
// Deploy: supabase functions deploy send-order-confirmation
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

// Best-effort per-IP rate limit (10/min). In-memory per isolate — for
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
  return recent.length > 10
}

type ConfirmationRequest = {
  email?: string
  name?: string
  orderNumber?: string | number
  total?: number
  items?: { name: string; quantity: number }[]
  /** When set (Arabic label), this email is a status-change notification. */
  statusLabel?: string
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response(null, { headers: corsHeaders })
  if (request.method !== "POST") return json({ error: "method-not-allowed" }, 405)
  if (rateLimited(request)) return json({ error: "rate-limited" }, 429)

  const apiKey = Deno.env.get("RESEND_API_KEY")
  if (!apiKey) {
    return json({ sent: false, reason: "email-not-configured" })
  }

  let body: ConfirmationRequest
  try {
    body = await request.json()
  } catch {
    return json({ error: "invalid-json" }, 400)
  }
  if (!body.email) return json({ error: "missing-email" }, 400)

  const from = Deno.env.get("ORDER_FROM_EMAIL") ?? "onboarding@resend.dev"
  const orderRef = body.orderNumber ?? ""
  const siteUrl = (Deno.env.get("SITE_URL") ?? "https://nexora.eg").replace(/\/$/, "")

  const escapeHtml = (v: string) =>
    v.replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c,
    )

  const items = body.items ?? []
  const itemsText = items.map((i) => `• ${i.name} × ${i.quantity}`).join("\n")
  const itemsHtml = items.length
    ? `<table role="presentation" style="width:100%;border-collapse:collapse;margin:16px 0">
        ${items
          .map(
            (i) =>
              `<tr><td style="padding:8px 0;border-bottom:1px solid #eee">${escapeHtml(i.name)}</td><td style="padding:8px 0;border-bottom:1px solid #eee;text-align:left" dir="ltr">×${i.quantity}</td></tr>`,
          )
          .join("")}
      </table>`
    : ""

  const isStatusUpdate = Boolean(body.statusLabel)
  const status = body.statusLabel ?? ""
  const isShipped = status.includes("شحن")
  const isDelivered = status.includes("تسليم") || status.includes("تم التوصيل")
  const isCancelled = status.includes("ملغي") || status.includes("ألغ")

  const subject = isStatusUpdate
    ? `تحديث طلبك #NX-${orderRef}: ${status}`
    : `تم استلام طلبك — NEXORA #NX-${orderRef}`

  const intro = isCancelled
    ? "نأسف لإبلاغك أنه تم إلغاء هذا الطلب. إن كان الإلغاء بغير رغبتك أو احتجت إلى أي مساعدة، يسعدنا خدمتك في أي وقت عبر 19999."
    : isDelivered
      ? "طلبك أصبح الآن بين يديك. نتمنى أن ينال إعجابك، ويسعدنا دائمًا سماع رأيك في تقييم المنتجات."
      : isShipped
        ? "طلبك في الطريق إليك الآن. سيتصل بك مندوب التوصيل قبل الوصول بوقت قصير — تأكد من إتاحة هاتفك."
        : isStatusUpdate
          ? "هناك تحديث جديد على حالة طلبك، وتفاصيله أدناه."
          : "شكرًا لثقتك بـ NEXORA. استلمنا طلبك، ونجهّزه لك الآن بعناية — وسنتصل بك قريبًا لتأكيد موعد التوصيل."

  const heading = isStatusUpdate ? "تحديث حالة طلبك" : "تم استلام طلبك بنجاح"

  const html = `
    <div dir="rtl" style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;background:#ffffff;color:#0f172a">
      <div style="background:#1e3a8a;color:#ffffff;padding:20px 28px;border-radius:12px 12px 0 0">
        <div style="font-size:20px;font-weight:800;letter-spacing:2px" dir="ltr">NEXORA<span style="color:#f59e0b">.</span></div>
      </div>
      <div style="padding:28px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 12px 12px">
        <h1 style="font-size:22px;margin:0 0 12px">${heading}</h1>
        <p style="margin:0 0 6px">أهلاً ${escapeHtml(body.name ?? "")}،</p>
        <p style="margin:0 0 14px;line-height:1.8;color:#334155">${intro}</p>
        <p style="margin:0 0 4px">رقم الطلب: <strong dir="ltr">#NX-${escapeHtml(String(orderRef))}</strong></p>
        ${
          isStatusUpdate
            ? `<p style="margin:0 0 4px">الحالة الجديدة: <strong>${escapeHtml(status)}</strong></p>`
            : ""
        }
        ${body.total != null ? `<p style="margin:0 0 4px">إجمالي الطلب: <strong>${body.total} ج.م</strong> (شامل الضريبة)</p>` : ""}
        ${itemsHtml}
        <p style="margin:20px 0 0">
          <a href="${siteUrl}/account/orders" style="display:inline-block;background:#1e3a8a;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:700">متابعة طلباتي</a>
        </p>
        <p style="margin:24px 0 0;font-size:13px;line-height:1.9;color:#64748b">
          أي استفسار؟ نحن هنا لخدمتك على مدار اليوم عبر الهاتف <span dir="ltr">19999</span> أو البريد <span dir="ltr">support@nexora.eg</span>.<br>
          شكرًا لتسوقك مع NEXORA — وجهتك الموثوقة للتسوق في مصر.
        </p>
      </div>
    </div>`

  const text = [
    heading,
    `أهلاً ${body.name ?? ""}،`,
    intro,
    `رقم الطلب: #NX-${orderRef}`,
    isStatusUpdate ? `الحالة الجديدة: ${status}` : "",
    body.total != null ? `إجمالي الطلب: ${body.total} ج.م (شامل الضريبة)` : "",
    itemsText,
    `متابعة طلباتك: ${siteUrl}/account/orders`,
    "للاستفسار: 19999 — support@nexora.eg",
  ]
    .filter(Boolean)
    .join("\n")

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [body.email],
      subject,
      html,
      text,
    }),
  })

  if (!res.ok) {
    console.error("[send-order-confirmation] Resend error", res.status, await res.text())
    return json({ sent: false, reason: "provider-error" }, 502)
  }
  return json({ sent: true })
})
