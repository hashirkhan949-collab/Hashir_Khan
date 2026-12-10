import { useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { CONTACT_EMAIL, LINKS } from '../content'

gsap.registerPlugin(ScrollTrigger)

type Status = { kind: 'idle' | 'sending' | 'ok' | 'error'; text: string }

const field =
  'w-full rounded-xl border border-edge bg-navy-900 px-4 py-3 text-sm text-snow placeholder:text-fog/70 transition-colors focus:border-violet focus:outline-none'

export default function Contact() {
  const root = useRef<HTMLElement>(null)
  const [status, setStatus] = useState<Status>({ kind: 'idle', text: '' })

  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('[data-head]', {
          y: 36,
          opacity: 0,
          duration: 1,
          stagger: 0.1,
          ease: 'expo.out',
          scrollTrigger: { trigger: root.current, start: 'top 70%', once: true },
        })
      }, root)
      return () => ctx.revert()
    })
    return () => mm.revert()
  }, [])

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>
    setStatus({ kind: 'sending', text: 'Sending…' })
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (res.ok) {
        form.reset()
        setStatus({ kind: 'ok', text: 'Message sent. I reply within 48 hours.' })
      } else {
        const err = (await res.json().catch(() => ({}))) as { error?: string }
        setStatus({ kind: 'error', text: `${err.error ?? `Failed (${res.status}).`} Email me directly: ${CONTACT_EMAIL}` })
      }
    } catch {
      setStatus({ kind: 'error', text: `Unable to send. Email me directly: ${CONTACT_EMAIL}` })
    }
  }

  return (
    <section id="contact" ref={root} className="scroll-mt-16 border-t border-edge/60 py-24 lg:py-32">
      <div className="mx-auto grid max-w-7xl gap-14 px-6 lg:grid-cols-12 lg:px-10">
        <div className="lg:col-span-5">
          <p data-head className="text-xs font-medium uppercase tracking-[0.3em] text-cyan">
            Contact
          </p>
          <h2 data-head className="mt-5 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Let&apos;s build something that moves.
          </h2>
          <p data-head className="mt-6 max-w-md text-base leading-relaxed text-fog">
            Have a game interface, 3D scene, or motion piece? Send a message. I reply within 48 hours.
          </p>
          <ul data-head className="mt-8 space-y-3 text-sm">
            <li>
              <a className="text-snow underline decoration-violet underline-offset-4 hover:text-cyan" href={LINKS.email}>
                {CONTACT_EMAIL}
              </a>
            </li>
            <li>
              <a className="text-fog hover:text-snow" href={LINKS.behance} target="_blank" rel="noreferrer">
                behance.net/hashir11
              </a>
            </li>
            <li>
              <a className="text-fog hover:text-snow" href={LINKS.linkedin} target="_blank" rel="noreferrer">
                linkedin.com/in/hashir-khan-0b3675114
              </a>
            </li>
          </ul>
        </div>

        <form data-head onSubmit={onSubmit} className="space-y-4 lg:col-span-6 lg:col-start-7" noValidate={false}>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs text-fog">
              <span className="mb-2 block">Name</span>
              <input name="name" required maxLength={100} autoComplete="name" placeholder="Your name" className={field} />
            </label>
            <label className="block text-xs text-fog">
              <span className="mb-2 block">Email</span>
              <input name="email" type="email" required autoComplete="email" placeholder="you@example.com" className={field} />
            </label>
          </div>
          <label className="block text-xs text-fog">
            <span className="mb-2 block">Subject</span>
            <input name="subject" required maxLength={150} placeholder="What is it about?" className={field} />
          </label>
          <label className="block text-xs text-fog">
            <span className="mb-2 block">Project details</span>
            <textarea name="message" required rows={5} maxLength={5000} placeholder="Tell me about the project, timeline and budget." className={field} />
          </label>

          {/* honeypot: hidden from people, filled by bots */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label>
              Leave empty
              <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="submit"
              disabled={status.kind === 'sending'}
              className="btn-grad rounded-full bg-violet px-8 py-3.5 text-sm font-semibold text-onmedia transition-transform duration-300 hover:-translate-y-0.5 disabled:opacity-60"
            >
              Send message
            </button>
            <p role="status" aria-live="polite" className={'text-sm ' + (status.kind === 'ok' ? 'text-cyan' : 'text-fog')}>
              {status.text}
            </p>
          </div>
        </form>
      </div>

      <footer className="mx-auto mt-24 flex max-w-7xl flex-wrap items-center justify-between gap-4 border-t border-edge/60 px-6 pt-8 text-xs text-fog lg:px-10">
        <span>© {new Date().getFullYear()} Hashir Ahmed Khan</span>
        <span className="flex gap-5">
          <a className="hover:text-snow" href={LINKS.behance} target="_blank" rel="noreferrer">Behance</a>
          <a className="hover:text-snow" href={LINKS.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a className="hover:text-snow" href={LINKS.email}>Email</a>
        </span>
      </footer>
    </section>
  )
}
