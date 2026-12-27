import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { UIUX_DESTINATIONS } from '../content'

gsap.registerPlugin(ScrollTrigger)

export default function UiuxComingSoon() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 75%', once: true } })
        tl.from('[data-head]', { y: 36, opacity: 0, duration: 1, stagger: 0.1, ease: 'expo.out' })
          .from('[data-soon-card]', { y: 48, opacity: 0, duration: 1, ease: 'expo.out' }, '<0.25')
          .from('[data-dest]', { y: 20, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'expo.out' }, '<0.1')
      }, root)
      return () => ctx.revert()
    })
    return () => mm.revert()
  }, [])

  return (
    <section id="uiux" ref={root} className="scroll-mt-16 border-t border-edge/60 py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <p data-head className="text-xs font-medium uppercase tracking-[0.3em] text-cyan">Product design</p>
        <h2 data-head className="mt-5 max-w-2xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">UI/UX Design</h2>
        <p data-head className="mt-5 max-w-xl text-base leading-relaxed text-fog">
          Digital experiences designed with purpose, precision and interaction.
        </p>

        {/* 1px gradient border via padded wrapper */}
        <div data-soon-card className="mt-14 rounded-3xl bg-gradient-to-r from-violet/70 via-[#4f7cf7]/40 to-cyan/70 p-px">
          <div className="grid gap-10 rounded-[calc(1.5rem-1px)] bg-navy-900 p-7 sm:p-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:p-14">
            <div className="flex flex-col justify-center">
              <p className="text-xs font-medium uppercase tracking-[0.3em] text-fog">UI/UX case study</p>
              <p className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
                <span className="text-accent-gradient">ZUPP soda app</span>
              </p>
              <p className="mt-5 max-w-md text-base leading-relaxed text-fog">
                How do you pick a flavour you can’t taste? A self-initiated concept: brand, app, 3D cans and a prototype you can use.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="/zupp/" className="btn-grad rounded-full border border-violet bg-violet px-5 py-3 text-sm font-medium text-onmedia">Read the case study</a>
                <a href="/zupp/play/" className="btn-grad rounded-full border border-edge px-5 py-3 text-sm font-medium text-snow transition-colors hover:border-violet/60">Try the prototype</a>
              </div>
            </div>

            <a href="/zupp/" aria-label="Open the ZUPP case study" className="group block overflow-hidden rounded-2xl">
              <img
                src="/zupp/img/cover.webp"
                alt="ZUPP soda can and the app's taste dial on a cherry red background"
                width={1600}
                height={1200}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
              />
            </a>
          </div>
        </div>

        {/* future destinations: real links appear only when an href is added in content.ts */}
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {UIUX_DESTINATIONS.map((d) => (
            <li key={d.title} data-dest className="group rounded-2xl border border-edge/70 p-5 transition-colors duration-500 hover:border-violet/50">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-semibold"><span className="hover-gradient-text">{d.title}</span></h3>
                {d.href ? (
                  <a href={d.href} target="_blank" rel="noopener noreferrer" className="text-xs text-cyan">Open ↗</a>
                ) : (
                  <span className="shrink-0 rounded-full border border-edge px-2.5 py-1 text-[10px] uppercase tracking-[0.15em] text-fog">Soon</span>
                )}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-fog">{d.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
