import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import ThemeToggle from './ThemeToggle'

gsap.registerPlugin(ScrollTrigger)

const NAV = [
  { href: '#work', label: 'Work' },
  { href: '#about', label: 'About' },
  { href: '#expertise', label: 'Expertise' },
  { href: '#showreel', label: 'Showreel' },
  { href: '#experience', label: 'Experience' },
  { href: '#contact', label: 'Contact' },
]

// compact state starts once this share of the hero has scrolled past
const HERO_THRESHOLD = 0.3
const COMPACT_MAX_PX = 1000
const COMPACT_DROP_PX = 12

/** Width of the original full header, mirroring its Tailwind width classes. */
const fullWidth = () =>
  window.innerWidth >= 1024 ? Math.min(1440, window.innerWidth * 0.9) : Math.min(1440, window.innerWidth - 48)
/** Width of the compact floating pill: narrower, centred, never wider than the viewport. */
const compactWidth = () => Math.min(COMPACT_MAX_PX, window.innerWidth - 24)

export default function Header() {
  const [open, setOpen] = useState(false)
  const bar = useRef<HTMLDivElement>(null)

  // Top of page: the original full-width header, untouched (no pill, border or blur).
  // Past the threshold: one timeline morphs that same bar into a compact centred pill.
  // Only the fixed header changes size, so the page itself never reflows.
  useLayoutEffect(() => {
    const el = bar.current
    if (!el) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        paused: true,
        defaults: { duration: 0.55, ease: 'power3.out' },
        // back at the top: drop every inline style so the original CSS rules alone
        onReverseComplete: () => gsap.set([el, '[data-bar-inner]', '[data-nav]'], { clearProps: 'all' }),
      })
      tl.fromTo(el, { width: fullWidth, y: 0 }, { width: compactWidth, y: COMPACT_DROP_PX }, 0)
        .fromTo(
          '[data-bar-inner]',
          { paddingTop: 20, paddingBottom: 20, paddingLeft: 0, paddingRight: 0 },
          { paddingTop: 10, paddingBottom: 10, paddingLeft: 14, paddingRight: 10 },
          0,
        )
        .fromTo('[data-nav]', { columnGap: 36 }, { columnGap: 26 }, 0)
        .fromTo('[data-pill]', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, 0.05)

      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
      const sync = (active: boolean) => {
        tl.invalidate().progress(active ? 1 : 0)
        if (!active) gsap.set([el, '[data-bar-inner]', '[data-nav]'], { clearProps: 'all' })
      }
      ScrollTrigger.create({
        trigger: '#top',
        start: () => `top+=${Math.round((document.getElementById('top')?.offsetHeight ?? 600) * HERO_THRESHOLD)} top`,
        // never-reached end: with 'max' the trigger deactivated at the page bottom and
        // expanded the bar back over the content; only the start line should decide the state
        end: '+=10000000',
        invalidateOnRefresh: true,
        onToggle: (self) => {
          if (reduce.matches) return sync(self.isActive)
          if (self.isActive) tl.invalidate().timeScale(1).play(0)
          else tl.timeScale(1.3).reverse()
        },
        // reload / resize / anchor jump: snap to the right state with fresh widths
        onRefresh: (self) => sync(self.isActive),
      })
    }, el)
    return () => ctx.revert()
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
      <div ref={bar} className="pointer-events-auto relative mx-auto w-[min(1440px,calc(100%-3rem))] lg:w-[min(1440px,90vw)]">
        {/* floating pill background (hidden at the top of the page) */}
        <div
          data-pill
          aria-hidden="true"
          className="invisible absolute inset-0 rounded-full border border-snow/[0.08] bg-navy-900/65 opacity-0 shadow-[0_1rem_2.5rem_-1.25rem_rgb(0_0_0_/_0.85)] backdrop-blur-xl backdrop-saturate-150"
        />
        {open && <div aria-hidden="true" className="absolute -inset-x-3 inset-y-0 rounded-[1.75rem] border border-edge/60 bg-navy-950/95 lg:hidden" />}

        <div data-bar-inner className="relative flex items-center justify-between py-5">
          <a href="#top" className="flex items-center gap-3" aria-label="Hashir Ahmed Khan, home">
            <span className="flex size-9 items-center justify-center rounded-lg border border-snow/70 text-sm font-semibold tracking-tight">
              HA
            </span>
            <span className="hidden text-sm font-semibold uppercase tracking-[0.18em] sm:block">Hashir Ahmed Khan</span>
          </a>

          <nav data-nav aria-label="Sections" className="hidden items-center gap-9 text-[15px] text-fog lg:flex">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="transition-colors hover:text-snow focus-visible:text-snow">
                {n.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <a
              href="#contact"
              className="btn-grad group flex items-center gap-2 rounded-full border border-snow/30 px-5 py-2.5 text-sm font-medium transition-colors hover:border-violet hover:bg-violet/15"
            >
              Let&apos;s talk
              <span aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                ↗
              </span>
            </a>
            <button
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-controls="mobile-nav"
              className="flex size-10 items-center justify-center rounded-full border border-edge lg:hidden"
            >
              <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
              <span aria-hidden="true" className="text-lg leading-none">{open ? '✕' : '☰'}</span>
            </button>
          </div>
        </div>

        {open && (
          <nav id="mobile-nav" aria-label="Sections" className="relative border-t border-edge/60 pb-4 lg:hidden">
            {NAV.map((n) => (
              <a
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                className="block border-b border-edge/40 py-4 text-lg text-snow last:border-b-0"
              >
                {n.label}
              </a>
            ))}
          </nav>
        )}
      </div>
    </header>
  )
}
