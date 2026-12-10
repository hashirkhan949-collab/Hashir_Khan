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
          .from('[data-wire]', { scaleX: 0, transformOrigin: 'left center', duration: 0.8, stagger: 0.06, ease: 'expo.out' }, '<0.3')
          .from('[data-dest]', { y: 20, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'expo.out' }, '<0.1')
        // slow scanning highlight across the wireframe
        gsap.fromTo('[data-scan]', { xPercent: -100 }, { xPercent: 340, duration: 5.5, ease: 'sine.inOut', repeat: -1, repeatDelay: 1.5 })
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
              <p className="text-xs font-medium uppercase tracking-[0.3em] text-fog">UI/UX Case Studies</p>
              <p className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
                <span className="text-accent-gradient">Coming Soon</span>
              </p>
              <p className="mt-5 max-w-md text-base leading-relaxed text-fog">
                Currently preparing a collection of product interfaces, web experiences and interactive dashboards.
              </p>
            </div>

            {/* wireframe-style visual (decorative) */}
            <div aria-hidden="true" className="relative overflow-hidden rounded-2xl border border-edge bg-navy-950/70 p-4 sm:p-5">
              <span data-scan className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-cyan/[0.07] to-transparent" />
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-edge" /><span className="h-2 w-2 rounded-full bg-edge" /><span className="h-2 w-2 rounded-full bg-edge" />
                <span data-wire className="ml-3 h-2 flex-1 rounded-full bg-edge/70" />
              </div>
              <div className="mt-4 grid grid-cols-[4.5rem_1fr] gap-3">
                <div className="space-y-2 rounded-lg border border-edge/70 p-2">
                  {[0, 1, 2, 3].map((i) => <span key={i} data-wire className={`block h-1.5 rounded-full ${i === 1 ? 'bg-violet/70' : 'bg-edge'}`} />)}
                </div>
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-2">
                    {['bg-violet/50', 'bg-[#4f7cf7]/45', 'bg-cyan/50'].map((c) => (
                      <div key={c} className="rounded-lg border border-edge/70 p-2">
                        <span data-wire className={`block h-1.5 w-2/3 rounded-full ${c}`} />
                        <span data-wire className="mt-2 block h-1 w-1/2 rounded-full bg-edge" />
                      </div>
                    ))}
                  </div>
                  <div className="flex h-20 items-end gap-1.5 rounded-lg border border-edge/70 p-2">
                    {[40, 65, 50, 80, 58, 92, 70].map((h, i) => (
                      <span key={i} data-wire className="flex-1 rounded-sm bg-gradient-to-t from-violet/50 to-cyan/50" style={{ height: `${h}%` }} />
                    ))}
                  </div>
                  <span data-wire className="block h-1.5 w-3/4 rounded-full bg-edge" />
                </div>
              </div>
            </div>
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
