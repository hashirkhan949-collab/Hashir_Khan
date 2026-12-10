import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { DISCIPLINES, HERO } from '../content'
import WaveRibbon from './WaveRibbon'

gsap.registerPlugin(ScrollTrigger)

export default function Hero() {
  const root = useRef<HTMLElement>(null)
  const portraitImg = useRef<HTMLImageElement>(null)

  useLayoutEffect(() => {
    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
        // each portrait property has exactly ONE owner, so tweens never record each
        // other's in-between values: intro -> [data-portrait-intro], scroll ->
        // [data-portrait-scroll], pointer parallax -> [data-portrait-img]
        tl.from('[data-portrait-intro]', { opacity: 0, scale: 1.08, duration: 1.8 }, 0)
          .from('[data-ribbon]', { autoAlpha: 0, duration: 2.2 }, 0.4)
          .from('[data-eyebrow-line]', { scaleX: 0, transformOrigin: 'left', duration: 1 }, 0.2)
          .from('[data-eyebrow]', { opacity: 0, x: -12, duration: 0.8 }, 0.35)
          .from('[data-line]', { yPercent: 110, duration: 1.3, stagger: 0.1 }, 0.3)
          .from('[data-fade]', { opacity: 0, y: 20, duration: 1, stagger: 0.08 }, 0.9)
          .from('[data-strip] li', { opacity: 0, y: 16, duration: 0.8, stagger: 0.05 }, 1.1)

        // scroll: portrait drifts down and dims slightly, text drifts up
        const scrub = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true }
        gsap.fromTo('[data-portrait-scroll]', { yPercent: 0, opacity: 1 }, { yPercent: 8, opacity: 0.6, ease: 'none', scrollTrigger: scrub })
        gsap.fromTo('[data-copy]', { yPercent: 0 }, { yPercent: -10, ease: 'none', scrollTrigger: { ...scrub } })
      }, root)
      return () => ctx.revert()
    })

    // pointer parallax on the portrait (fine pointers only)
    mm.add('(prefers-reduced-motion: no-preference) and (pointer: fine) and (min-width: 1024px)', () => {
      const img = root.current?.querySelector<HTMLElement>('[data-portrait-img]')
      if (!img) return
      const x = gsap.quickTo(img, 'x', { duration: 1.2, ease: 'power3.out' })
      const y = gsap.quickTo(img, 'y', { duration: 1.2, ease: 'power3.out' })
      const onMove = (e: PointerEvent) => {
        x((e.clientX / window.innerWidth - 0.5) * -18)
        y((e.clientY / window.innerHeight - 0.5) * -12)
      }
      window.addEventListener('pointermove', onMove)
      return () => window.removeEventListener('pointermove', onMove)
    })

    return () => mm.revert()
  }, [])

  return (
    <section id="top" ref={root} className="relative isolate overflow-hidden bg-navy-950">
      {/* layer 1–2: dark background, soft colour glow and fine grain texture */}
      <div aria-hidden="true" className="hero-glow pointer-events-none absolute inset-0 -z-40 opacity-30" />
      <div aria-hidden="true" className="hero-grain pointer-events-none absolute inset-0 -z-30" />

      {/* layer 3: wave ribbon, behind the portrait and the copy */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-20 hidden sm:block">
        <WaveRibbon portraitRef={portraitImg} />
      </div>

      {/* layer 4: portrait, blended into the navy so no image boundary shows */}
      <div
        data-portrait
        className="pointer-events-none absolute right-[-12%] top-16 -z-10 aspect-square w-[95%] max-w-xl opacity-35 sm:right-[-6%] sm:top-24 sm:w-[62%] lg:bottom-[8%] lg:right-0 lg:top-[7%] lg:aspect-auto lg:w-[46%] lg:max-w-none lg:opacity-100"
      >
        <div data-portrait-scroll className="h-full w-full">
          <div data-portrait-intro className="h-full w-full">
            <img
              ref={portraitImg}
              data-portrait-img
              src="/hashir-portrait-cutout.webp"
              alt="Portrait of Hashir Ahmed Khan"
              width={1254}
              height={1254}
              fetchPriority="high"
              className="portrait-mask h-full w-full object-cover object-[50%_20%]"
            />
          </div>
        </div>
      </div>

      <div className="mx-auto w-[min(1440px,calc(100%-3rem))] lg:w-[min(1440px,90vw)]">
        <div className="flex min-h-[auto] flex-col lg:min-h-[100svh]">
          <div data-copy className="relative pb-12 pt-28 sm:pt-32 lg:max-w-[60%] lg:pb-10 lg:pt-[clamp(8.5rem,19vh,13rem)]">
            <p className="flex items-center gap-4 text-xs font-medium uppercase tracking-[0.22em] text-fog">
              <span data-eyebrow-line className="h-px w-11 bg-violet" aria-hidden="true" />
              <span data-eyebrow>{HERO.eyebrow}</span>
            </p>

            <h1 className="mt-8 text-[clamp(2.75rem,5.3vw,6.4rem)] font-semibold leading-[0.98] tracking-[-0.035em] [text-wrap:balance]">
              {HERO.lines.map((line, i) => (
                <span key={line} className="block overflow-hidden pb-[0.08em] lg:whitespace-nowrap">
                  <span data-line className="block">
                    {line}
                    {i === HERO.lines.length - 1 && (
                      <>
                        {' '}
                        <span className="text-accent-gradient">{HERO.accent}</span>
                      </>
                    )}
                  </span>
                </span>
              ))}
            </h1>

            <p data-fade className="mt-9 text-xs font-semibold uppercase tracking-[0.18em] text-snow sm:text-sm">
              {HERO.roles.join('  ·  ')}
            </p>
            <p data-fade className="mt-4 max-w-[36rem] text-lg leading-relaxed text-fog [text-wrap:pretty] sm:text-xl">
              {HERO.summary}
            </p>

            <div data-fade className="mt-9 flex items-center">
              <a
                href="#work"
                className="btn-grad group flex items-center gap-4 rounded-full bg-violet py-2.5 pl-7 pr-2.5 text-base font-medium text-onmedia shadow-[0_1rem_3rem_-1rem_rgb(139_92_246_/_0.7)] transition-transform duration-300 hover:-translate-y-0.5"
              >
                Explore My Work
                <span
                  aria-hidden="true"
                  className="flex size-10 items-center justify-center rounded-full bg-onmedia/20 transition-transform duration-500 group-hover:rotate-[-45deg]"
                >
                  ↘
                </span>
              </a>
            </div>
          </div>

          {/* location + availability, bottom-right on desktop */}
          <div data-fade className="mb-10 flex flex-col gap-3 text-sm lg:absolute lg:bottom-[8.5rem] lg:right-[5vw] lg:mb-0 lg:items-end">
            <p>
              <span className="mr-3 text-xs uppercase tracking-[0.2em] text-fog">Based in</span>
              <span className="text-snow">{HERO.basedIn}</span>
            </p>
            <p className="flex items-center gap-2 text-snow">
              <span className="relative flex size-2.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400/60" />
                <span className="relative inline-flex size-2.5 rounded-full bg-emerald-400" />
              </span>
              Available for projects
            </p>
          </div>

          {/* discipline strip */}
          <ul
            data-strip
            className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-edge/70 py-7 lg:mt-auto text-[15px] text-fog sm:grid-cols-4 lg:flex lg:justify-between"
          >
            {DISCIPLINES.map((d, i) => (
              <li key={d} className="flex items-baseline gap-2.5">
                <span className="text-xs tabular-nums text-fog/70">{String(i + 1).padStart(2, '0')}</span>
                <span className="text-snow/90">{d}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
