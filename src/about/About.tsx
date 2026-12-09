import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ABOUT } from '../content'

gsap.registerPlugin(ScrollTrigger)

export default function About() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('[data-about]', {
          y: 40,
          opacity: 0,
          duration: 1,
          stagger: 0.1,
          ease: 'expo.out',
          scrollTrigger: { trigger: root.current, start: 'top 70%', once: true },
        })
        gsap.from('[data-portrait]', {
          clipPath: 'inset(0 0 100% 0)',
          duration: 1.4,
          ease: 'expo.out',
          scrollTrigger: { trigger: root.current, start: 'top 70%', once: true },
        })
        // parallax: the photo drifts slower than the page
        gsap.fromTo(
          '[data-portrait-img]',
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: 'none',
            scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        )
      }, root)
      return () => ctx.revert()
    })
    return () => mm.revert()
  }, [])

  return (
    <section id="about" ref={root} className="scroll-mt-16 border-t border-edge/60 py-24 lg:py-32">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 lg:grid-cols-12 lg:px-10">
        <div className="lg:col-span-5">
          <div
            data-portrait
            className="relative aspect-square overflow-hidden rounded-3xl border border-edge bg-navy-900 shadow-[0_2rem_6rem_-2rem_rgb(139_92_246_/_0.5)]"
          >
            <img
              data-portrait-img
              src="/hashir-portrait.webp"
              alt="Portrait of Hashir Ahmed Khan"
              width={900}
              height={900}
              loading="lazy"
              decoding="async"
              className="h-[112%] w-full object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <p data-about className="text-xs font-medium uppercase tracking-[0.3em] text-cyan">
            About
          </p>
          <h2 data-about className="mt-5 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            {ABOUT.title}
          </h2>
          {ABOUT.paragraphs.map((p) => (
            <p key={p.slice(0, 20)} data-about className="mt-6 max-w-xl text-base leading-relaxed text-fog">
              {p}
            </p>
          ))}
          <p data-about className="mt-8 max-w-xl border-l-2 border-violet pl-5 text-base leading-relaxed text-snow">
            {ABOUT.philosophy}
          </p>
        </div>
      </div>
    </section>
  )
}
