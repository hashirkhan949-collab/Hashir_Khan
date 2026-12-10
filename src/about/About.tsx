import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ABOUT_STORY } from '../content'
import ScrollVideo, { type VideoController } from './ScrollVideo'

gsap.registerPlugin(ScrollTrigger)

// Final approved morph (joystick -> browser -> UI/UX -> AE/Unity/Blender workspace).
// Web copies are cropped to the object and encoded all-intra so every frame seeks exactly.
const MORPH_SOURCES = [
  { src: '/about/morph-1280.mp4', media: '(min-width: 768px)' },
  { src: '/about/morph-640.mp4' },
] as const
const MORPH_SIZE = { width: 1280, height: 840 } as const

// Each paragraph ends on its own brightness: primary white first, softer greys after.
const PARAGRAPH_TONE = ['text-snow', 'text-snow/85', 'text-fog'] as const
const WORD_START_OPACITY = 0.14

// Master timeline is laid out in abstract units; ScrollTrigger maps them onto scroll.
const T = { total: 10, wordsEnd: 5.5, statsAt: 7, statsEnd: 9.4 } as const
// scroll distance the pinned section holds for (desktop / tablet)
const PIN_SCROLL = { desktop: 2400, tablet: 1600 } as const

export default function About() {
  const root = useRef<HTMLElement>(null)
  const sequence = useRef<VideoController>({ seek: null })

  useLayoutEffect(() => {
    const section = root.current
    if (!section) return
    const mm = gsap.matchMedia()

    mm.add(
      {
        motion: '(prefers-reduced-motion: no-preference)',
        desktop: '(min-width: 1024px)',
        // pin only where the whole section fits on screen; phones scroll naturally
        pinnable: '(min-width: 768px) and (min-height: 600px)',
      },
      (context) => {
        const { motion, desktop, pinnable } = context.conditions ?? {}
        if (!motion) {
          sequence.current.seek?.(1) // reduced motion: final frame, everything visible
          return
        }

        // 1. entrance: the section content rises into place before the pin engages
        gsap.fromTo(
          '[data-about-panel]',
          { y: pinnable ? '18vh' : 64, opacity: 0.4 },
          {
            y: 0,
            opacity: 1,
            ease: 'none',
            scrollTrigger: { trigger: section, start: 'top bottom', end: pinnable ? 'top top' : 'top 40%', scrub: 0.6 },
          },
        )

        // 2. ONE master timeline: words, frames and stats share a single ScrollTrigger
        const counters = gsap.utils.toArray<HTMLElement>('[data-count]')
        const frame = { p: 0 }
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: pinnable
            ? {
                trigger: section,
                start: 'top top',
                end: `+=${desktop ? PIN_SCROLL.desktop : PIN_SCROLL.tablet}`,
                pin: true,
                pinSpacing: true,
                anticipatePin: 1,
                scrub: 0.6,
                invalidateOnRefresh: true,
              }
            : { trigger: section, start: 'top 70%', end: 'bottom 75%', scrub: 0.6, invalidateOnRefresh: true },
        })

        tl.fromTo(frame, { p: 0 }, { p: 1, duration: T.total, onUpdate: () => sequence.current.seek?.(frame.p) }, 0)
          .fromTo('[data-about-label]', { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: 0.8 }, 0)
          .fromTo('[data-word]', { opacity: WORD_START_OPACITY, y: 6 }, { opacity: 1, y: 0, duration: 0.5, stagger: (T.wordsEnd - 0.5) / 80 }, 0.2)
          .fromTo('[data-stat]', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.25 }, T.statsAt)

        counters.forEach((el, i) => {
          const n = { v: 0 }
          tl.fromTo(
            n,
            { v: 0 },
            {
              v: Number(el.dataset.count ?? 0),
              duration: T.statsEnd - T.statsAt - i * 0.25,
              ease: 'power2.out',
              onUpdate: () => {
                el.textContent = String(Math.round(n.v))
              },
            },
            T.statsAt + i * 0.25,
          )
        })
        // short hold on the finished state before the pin releases
        tl.to({}, { duration: T.total - tl.duration() > 0 ? T.total - tl.duration() : 0.4 })
      },
      root,
    )

    return () => mm.revert()
  }, [])

  return (
    <section id="about" ref={root} className="relative z-10 scroll-mt-24 bg-navy-950 md:flex md:min-h-[100svh] md:items-center">
      <div
        data-about-panel
        className="mx-auto w-[min(1440px,calc(100%-3rem))] py-24 sm:py-28 md:py-[clamp(4.5rem,9vh,7rem)] lg:w-[min(1440px,90vw)]"
      >
        <div className="grid gap-10 md:grid-cols-[1.15fr_1fr] md:items-center md:gap-10 lg:gap-16">
          {/* left: label, story, stats */}
          <div>
            <p
              data-about-label
              className="mb-8 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.24em] text-snow lg:mb-10"
            >
              <span aria-hidden="true" className="size-1.5 rounded-full bg-gradient-to-br from-violet to-cyan" />
              {ABOUT_STORY.label}
            </p>

            <div data-about-copy className="space-y-6 lg:space-y-7">
              {ABOUT_STORY.paragraphs.map((paragraph, pi) => (
                <p
                  key={pi}
                  className={`max-w-[46rem] text-[clamp(1.15rem,1.6vw,1.6rem)] leading-[1.45] tracking-[-0.01em] [text-wrap:pretty] ${PARAGRAPH_TONE[pi] ?? 'text-fog'}`}
                >
                  {/* screen readers get the sentence whole; the per-word spans are visual only */}
                  <span className="sr-only">{paragraph}</span>
                  <span aria-hidden="true">
                    {paragraph.split(' ').map((word, wi) => (
                      <span key={wi} data-word className="inline-block">
                        {word}
                        {' '}
                      </span>
                    ))}
                  </span>
                </p>
              ))}
            </div>

            <dl data-stats className="mt-12 grid grid-cols-3 gap-6 border-t border-snow/[0.07] pt-8 lg:mt-[clamp(2.5rem,6vh,4.5rem)]">
              {ABOUT_STORY.stats.map((s) => (
                <div key={s.label} data-stat>
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="text-[clamp(2.25rem,4.2vw,4rem)] font-semibold leading-none tracking-[-0.04em] text-snow tabular-nums">
                    <span data-count={s.value}>{s.value}</span>
                    <span className="text-violet">{s.suffix}</span>
                  </dd>
                  <dd aria-hidden="true" className="mt-3 text-sm text-fog sm:text-base">
                    {s.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* right: scroll-scrubbed 3D morph video (first on phones) */}
          <div className="order-first md:order-none">
            <ScrollVideo
              sources={MORPH_SOURCES}
              poster="/about/morph-poster.jpg"
              width={MORPH_SIZE.width}
              height={MORPH_SIZE.height}
              controller={sequence}
              label="3D game controller transforming into a browser, a UI/UX design screen, and finally an editing workspace with After Effects, Unity and Blender"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
