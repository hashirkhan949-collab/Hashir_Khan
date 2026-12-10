/**
 * Cloudflare Worker entry: serves the static site and handles POST /api/contact.
 * Ported from the old Pages Function (functions/api/contact.ts in the previous repo).
 * Secret required: RESEND_API_KEY (set with `wrangler secret put RESEND_API_KEY`
 * or in the Cloudflare dashboard). Never commit it.
 */

/** Workers Rate Limiting binding (configured in wrangler.jsonc as CONTACT_LIMITER). */
interface RateLimiter {
  limit: (options: { key: string }) => Promise<{ success: boolean }>
}

interface Env {
  ASSETS: { fetch: (req: Request) => Promise<Response> }
  RESEND_API_KEY?: string
  CONTACT_LIMITER?: RateLimiter
}

type Fields = { name: string; email: string; subject: string; message: string }

const DESTINATION_EMAIL = 'hashirkhan949@gmail.com'
// must match the period of CONTACT_LIMITER in wrangler.jsonc
const RATE_PERIOD_SECONDS = 60

const MAX_BODY_BYTES = 20 * 1024
// server-side limits mirror the form's maxLength (email: RFC 5321 max)
const LIMITS = { name: 100, email: 254, subject: 150, message: 5000 } as const
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * The Worker serves the site itself, so a legitimate form post always comes from the
 * same origin as the request URL: production workers.dev, a preview URL or a future
 * custom domain all pass without a hard-coded list. Browsers always send Origin on
 * fetch POSTs; Referer is a fallback for clients that strip Origin.
 */
function sameOrigin(request: Request): boolean {
  const own = new URL(request.url).origin
  const origin = request.headers.get('origin')
  if (origin) return origin === own
  const referer = request.headers.get('referer')
  if (!referer) return false
  try {
    return new URL(referer).origin === own
  } catch {
    return false
  }
}

/**
 * Read the body as a stream with a hard byte cap. Content-Length is only a fast
 * pre-check (it can be missing or false); the real limit is enforced per chunk,
 * and reading stops and the stream is cancelled as soon as the cap is passed.
 */
async function readCapped(request: Request): Promise<string | null> {
  const declared = Number(request.headers.get('content-length'))
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) return null
  if (!request.body) return ''
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    total += value.byteLength
    if (total > MAX_BODY_BYTES) {
      await reader.cancel().catch(() => {})
      return null
    }
    chunks.push(value)
  }
  const buf = new Uint8Array(total)
  let offset = 0
  for (const c of chunks) {
    buf.set(c, offset)
    offset += c.byteLength
  }
  return new TextDecoder().decode(buf)
}

/** Media type only (parameters such as charset are allowed), compared exactly. */
const isJson = (header: string | null) => (header ?? '').split(';')[0]!.trim().toLowerCase() === 'application/json'

const oneLine = (v: string) => v.replace(/[\r\n]+/g, ' ')

/** Strings only, trimmed, within limits; CR/LF removed from header-like fields. */
function validate(body: unknown): { fields: Fields } | { error: string } {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { error: 'Invalid request.' }
  const raw = body as Record<string, unknown>
  const out: Partial<Fields> = {}
  for (const key of ['name', 'email', 'subject', 'message'] as const) {
    const v = raw[key]
    if (typeof v !== 'string') return { error: 'Name, email, subject and message are required.' }
    const t = v.trim()
    if (!t) return { error: 'Name, email, subject and message are required.' }
    if (t.length > LIMITS[key]) return { error: `The ${key} is too long (max ${LIMITS[key]} characters).` }
    out[key] = t
  }
  const fields = out as Fields
  fields.name = oneLine(fields.name)
  fields.subject = oneLine(fields.subject)
  if (!EMAIL_RE.test(fields.email) || /[\r\n]/.test(fields.email)) return { error: 'Enter a valid email address.' }
  return { fields }
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

/**
 * Rate limit: 5 requests per 60 s per visitor IP (set in wrangler.jsonc).
 * Cloudflare's counters are approximate and kept per Cloudflare location, not
 * globally, so this slows abuse down but is not a strict global cap.
 *
 * Fails CLOSED: if the limit cannot be checked (binding missing, throwing or returning
 * something unexpected, or no trustworthy client IP), the request is refused with 503
 * and no email is sent. Details go to Workers Logs only.
 *
 * The key is only ever `cf-connecting-ip`, which Cloudflare sets itself and overwrites
 * on incoming requests. Visitor-controlled headers (X-Forwarded-For, X-Real-IP, ...)
 * are never read, and there is no shared fallback key.
 */
type LimitResult = 'allowed' | 'limited' | 'unavailable'

async function checkRateLimit(request: Request, env: Env): Promise<LimitResult> {
  const ip = request.headers.get('cf-connecting-ip')?.trim()
  if (!ip) {
    console.error('Rate limit unavailable: request has no cf-connecting-ip')
    return 'unavailable'
  }
  if (!env.CONTACT_LIMITER) {
    console.error('Rate limit unavailable: CONTACT_LIMITER binding is missing')
    return 'unavailable'
  }
  try {
    const result: unknown = await env.CONTACT_LIMITER.limit({ key: ip })
    if (!result || typeof result !== 'object' || typeof (result as { success?: unknown }).success !== 'boolean') {
      console.error('Rate limit unavailable: unexpected binding response')
      return 'unavailable'
    }
    return (result as { success: boolean }).success ? 'allowed' : 'limited'
  } catch (err) {
    console.error('Rate limit unavailable: binding error', err)
    return 'unavailable'
  }
}

async function contact(request: Request, env: Env): Promise<Response> {
  if (!sameOrigin(request)) return json({ error: 'Forbidden.' }, 403)
  if (!isJson(request.headers.get('content-type'))) return json({ error: 'Content-Type must be application/json.' }, 415)

  const rate = await checkRateLimit(request, env)
  if (rate === 'unavailable') {
    return json({ error: 'The contact form is temporarily unavailable. Please try again later or email directly.' }, 503)
  }
  if (rate === 'limited') {
    const res = json({ error: 'Too many requests. Wait a minute and try again.' }, 429)
    res.headers.set('Retry-After', String(RATE_PERIOD_SECONDS))
    return res
  }

  const text = await readCapped(request)
  if (text === null) return json({ error: 'Request too large.' }, 413)
  let body: unknown
  try {
    body = JSON.parse(text)
  } catch {
    return json({ error: 'Invalid JSON' }, 400)
  }

  // honeypot: bots fill the hidden field; pretend success without sending
  const trap = body && typeof body === 'object' ? (body as { website?: unknown }).website : undefined
  if (typeof trap === 'string' && trap.trim()) return json({ ok: true })
  const checked = validate(body)
  if ('error' in checked) return json({ error: checked.error }, 400)
  const { name, email, subject, message } = checked.fields
  if (!env.RESEND_API_KEY) return json({ error: 'Email service is not configured.' }, 500)

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.RESEND_API_KEY}` },
      body: JSON.stringify({
        from: 'onboarding@resend.dev',
        to: DESTINATION_EMAIL,
        subject: `[Portfolio] ${subject}`,
        text: `New portfolio contact message:\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}\n`,
        reply_to: email,
      }),
    })
    if (!res.ok) {
      // details go to Workers Logs only; the visitor gets a generic message
      const detail = (await res.json().catch(() => ({}))) as { name?: string; message?: string }
      const reason = `${res.status} ${detail.name ?? 'error'}: ${detail.message ?? 'no message'}`
      console.error('Resend rejected the email:', reason)
      return json({ error: 'Email could not be sent.' }, 502)
    }
  } catch (err) {
    console.error('Network error', err)
    return json({ error: 'Email could not be sent.' }, 500)
  }
  return json({ ok: true })
}

/**
 * Security headers for responses the Worker produces itself (/api/*). Static assets
 * get the same set from public/_headers. API responses are JSON only, so their CSP
 * can block everything.
 */
const SECURITY_HEADERS: Record<string, string> = {
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'X-Frame-Options': 'DENY',
}
const API_CSP = "default-src 'none'; frame-ancestors 'none'"

function secure(res: Response, api: boolean): Response {
  const out = new Response(res.body, res)
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) if (!out.headers.has(k)) out.headers.set(k, v)
  if (api) {
    out.headers.set('Content-Security-Policy', API_CSP)
    out.headers.set('Cache-Control', 'no-store')
  } else if (!out.headers.has('Content-Security-Policy')) {
    // assets normally carry the full set from public/_headers; keep clickjacking protection regardless
    out.headers.set('Content-Security-Policy', "frame-ancestors 'none'")
  }
  return out
}

async function route(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url)
  if (url.pathname === '/api/contact') {
    if (request.method === 'POST') return secure(await contact(request, env), true)
    return secure(json({ error: 'Method not allowed' }, 405), true)
  }
  return secure(await env.ASSETS.fetch(request), false)
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    try {
      return await route(request, env)
    } catch (err) {
      // technical details (message, stack) go to Workers Logs only
      console.error('Unhandled error', err instanceof Error ? (err.stack ?? err.message) : err)
      return secure(json({ error: 'Something went wrong. Please try again later.' }, 500), true)
    }
  },
}
