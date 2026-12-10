import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { EXPERTISE } from '../content'

gsap.registerPlugin(ScrollTrigger)

export default function Expertise() {
  const root = useRef<HTMLElement>(null)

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
          scrollTrigger: { trigger: root.current, start: 'top 75%', once: true },
        })
        gsap.utils.toArray<HTMLElement>('[data-row]').forEach((el) => {
          gsap.from(el, {
            y: 40,
            opacity: 0,
            duration: 0.9,
            ease: 'expo.out',
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          })
        })
      }, root)
      return () => ctx.revert()
    })
    return () => mm.revert()
  }, [])

  return (
    <section id="expertise" ref={root} className="scroll-mt-16 border-t border-edge/60 py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <p data-head className="text-xs font-medium uppercase tracking-[0.3em] text-cyan">
          Expertise
        </p>
        <h2 data-head className="mt-5 max-w-2xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
          Seven disciplines, one motion language.
        </h2>

        <ol className="mt-14 divide-y divide-edge/60 border-y border-edge/60">
          {EXPERTISE.map((e, i) => (
            <li
              key={e.title}
              data-row
              className="group grid items-baseline gap-2 py-7 transition-colors duration-500 hover:bg-violet/[0.06] sm:grid-cols-12 sm:gap-6 sm:px-4"
            >
              <span className="text-sm tabular-nums text-fog transition-colors duration-500 group-hover:text-cyan sm:col-span-1">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="text-xl font-semibold transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-2 sm:col-span-5 sm:text-2xl">
                <span data-title className="hover-gradient-text">{e.title}</span>
              </h3>
              <p className="max-w-md text-sm leading-relaxed text-fog sm:col-span-6">{e.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
