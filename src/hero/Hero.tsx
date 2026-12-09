import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { HEADLINE, INTRO, LINKS, SHOWREEL_ID } from '../content'

gsap.registerPlugin(ScrollTrigger)

const ShapeScene = lazy(() => import('./ShapeScene'))

const canShow3D = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(min-width: 1024px)').matches &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function Hero() {
  const root = useRef<HTMLElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const [muted, setMuted] = useState(true)
  const [show3D] = useState(canShow3D)

  useLayoutEffect(() => {
    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
        tl.from('[data-line]', { yPercent: 115, duration: 1.3, stagger: 0.12 })
          .from('[data-fade]', { y: 24, opacity: 0, duration: 1, stagger: 0.09 }, '-=0.8')
          .from('[data-reel]', { y: 80, opacity: 0, scale: 0.96, duration: 1.4 }, '-=1.1')
        if (root.current?.querySelector('[data-shape]')) {
          tl.from('[data-shape]', { opacity: 0, scale: 0.85, duration: 1.6 }, '-=1.2')
        }

        // parallax: text and reel drift at different speeds on scroll
        gsap.to('[data-headline]', {
          yPercent: -14,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
        })
        gsap.to('[data-reel]', {
          yPercent: -6,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
        })
        if (root.current?.querySelector('[data-shape]')) {
          gsap.to('[data-shape]', {
            yPercent: 28,
            ease: 'none',
            scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
          })
        }
      }, root)
      return () => ctx.revert()
    })

    return () => mm.revert()
  }, [])

  const toggleSound = () => {
    const func = muted ? 'unMute' : 'mute'
    frame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args: [] }), '*')
    setMuted(!muted)
  }

  const src =
    `https://www.youtube-nocookie.com/embed/${SHOWREEL_ID}` +
    `?autoplay=1&mute=1&loop=1&playlist=${SHOWREEL_ID}&controls=0&modestbranding=1&rel=0&playsinline=1&enablejsapi=1`

  return (
    <section id="top" ref={root} className="hero-glow relative overflow-hidden pb-20 pt-32 lg:pt-36">
      {show3D && (
        <div data-shape className="pointer-events-none absolute right-[-4rem] top-16 hidden h-[34rem] w-[34rem] lg:block" aria-hidden="true">
          <Suspense fallback={null}>
            <ShapeScene />
          </Suspense>
        </div>
      )}

      <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
        <div data-headline>
          <p data-fade className="text-xs font-medium uppercase tracking-[0.3em] text-cyan">
            Hashir Ahmed Khan
          </p>
          <h1 className="mt-6 text-5xl font-semibold leading-[1.02] tracking-tight sm:text-7xl lg:text-8xl">
            {HEADLINE.map((line) => (
              <span key={line} className="block overflow-hidden pb-2">
                <span data-line className="block">
                  {line}
                </span>
              </span>
            ))}
          </h1>
          <p data-fade className="mt-8 max-w-xl text-base leading-relaxed text-fog sm:text-lg">
            {INTRO}
          </p>

          <div data-fade className="mt-10 flex flex-wrap items-center gap-4">
            <a
              href="#work"
              className="rounded-full bg-violet px-7 py-3.5 text-sm font-semibold text-snow transition-transform duration-300 hover:-translate-y-0.5 hover:bg-violet/90"
            >
              View My Work
            </a>
            <a
              href={LINKS.email}
              className="rounded-full border border-edge px-7 py-3.5 text-sm font-semibold text-snow transition-colors hover:border-cyan hover:text-cyan"
            >
              Get in Touch
            </a>
            <span className="ml-2 flex gap-5 text-xs text-fog">
              <a className="transition-colors hover:text-snow" href={LINKS.behance} target="_blank" rel="noreferrer">
                Behance
              </a>
              <a className="transition-colors hover:text-snow" href={LINKS.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
            </span>
          </div>
        </div>

        {/* cinematic showreel frame */}
        <div data-reel className="relative mt-16 lg:mt-24">
          <div className="reel-frame relative aspect-video w-full overflow-hidden rounded-2xl bg-navy-900 lg:rounded-3xl">
            <img
              src={`https://i.ytimg.com/vi/${SHOWREEL_ID}/maxresdefault.jpg`}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              fetchPriority="high"
            />
            <iframe
              ref={frame}
              title="Hashir Ahmed Khan showreel"
              src={src}
              allow="autoplay; encrypted-media; picture-in-picture"
              className="pointer-events-none absolute inset-0 h-full w-full"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/50 via-transparent to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-4 sm:p-6">
              <span className="text-[11px] font-medium uppercase tracking-[0.25em] text-snow/90">Showreel</span>
              <button
                onClick={toggleSound}
                aria-pressed={!muted}
                className="rounded-full border border-snow/30 bg-navy-950/60 px-4 py-2 text-xs font-medium text-snow backdrop-blur transition-colors hover:border-cyan hover:text-cyan"
              >
                {muted ? 'Play with sound' : 'Mute'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
