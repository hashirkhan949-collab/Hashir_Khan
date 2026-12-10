/**
 * Cloudflare Worker entry: serves the static site and handles POST /api/contact.
 * Ported from the old Pages Function (functions/api/contact.ts in the previous repo).
 * Secret required: RESEND_API_KEY (set with `wrangler secret put RESEND_API_KEY`
 * or in the Cloudflare dashboard). Never commit it.
 */

interface Env {
  ASSETS: { fetch: (req: Request) => Promise<Response> }
  RESEND_API_KEY?: string
}

type Payload = { name?: string; email?: string; subject?: string; message?: string; website?: string }

const DESTINATION_EMAIL = 'hashirkhan949@gmail.com'
const WINDOW_MS = 60_000
const MAX_REQUESTS = 5
const hits = new Map<string, { ts: number; count: number }>()

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

function limited(ip: string) {
  const now = Date.now()
  const e = hits.get(ip)
  if (!e || now - e.ts > WINDOW_MS) {
    hits.set(ip, { ts: now, count: 1 })
    return false
  }
  e.count += 1
  return e.count > MAX_REQUESTS
}

async function contact(request: Request, env: Env): Promise<Response> {
  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown'
  if (limited(ip)) return json({ error: 'Too many requests. Wait a minute and try again.' }, 429)

  let body: Payload
  try {
    body = (await request.json()) as Payload
  } catch {
    return json({ error: 'Invalid JSON' }, 400)
  }

  if (body.website?.trim()) return json({ ok: true }) // honeypot
  const { name, email, subject, message } = body
  if (!name || !email || !subject || !message) {
    return json({ error: 'Name, email, subject and message are required.' }, 400)
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'Enter a valid email address.' }, 400)
  if (!env.RESEND_API_KEY) return json({ error: 'Email service is not configured.' }, 500)

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.RESEND_API_KEY}` },
      body: JSON.stringify({
        from: 'onboarding@resend.dev',
        to: DESTINATION_EMAIL,
        subject: `[Portfolio] ${subject.slice(0, 150)}`,
        text: `New portfolio contact message:\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}\n`,
        reply_to: email,
      }),
    })
    if (!res.ok) {
      // Resend errors are { statusCode, name, message } and never echo the API key,
      // so the reason is safe to log and to return for diagnosis
      const detail = (await res.json().catch(() => ({}))) as { name?: string; message?: string }
      const reason = `${res.status} ${detail.name ?? 'error'}: ${detail.message ?? 'no message'}`
      console.error('Resend rejected the email:', reason)
      return json({ error: 'Email could not be sent.', reason }, 502)
    }
  } catch (err) {
    console.error('Network error', err)
    return json({ error: 'Email could not be sent.' }, 500)
  }
  return json({ ok: true })
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    if (url.pathname === '/api/contact') {
      if (request.method === 'POST') return contact(request, env)
      return json({ error: 'Method not allowed' }, 405)
    }
    return env.ASSETS.fetch(request)
  },
}
