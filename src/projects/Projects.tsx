import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { CATEGORIES, PROJECTS } from '../projects'

gsap.registerPlugin(ScrollTrigger)

export default function Projects() {
  const root = useRef<HTMLElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  const [filter, setFilter] = useState('All')

  const visible = filter === 'All' ? PROJECTS : PROJECTS.filter((p) => p.category === filter)

  // section heading reveal (once)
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
      }, root)
      return () => ctx.revert()
    })
    return () => mm.revert()
  }, [])

  // card reveal: re-runs whenever the filter changes
  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>('[data-card]').forEach((el, i) => {
          gsap.from(el, {
            y: 56,
            opacity: 0,
            duration: 0.9,
            delay: (i % 3) * 0.08,
            ease: 'expo.out',
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          })
        })
      }, grid)
      ScrollTrigger.refresh()
      return () => ctx.revert()
    })
    return () => mm.revert()
  }, [filter])

  return (
    <section id="work" ref={root} className="relative scroll-mt-16 border-t border-edge/60 py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p data-head className="text-xs font-medium uppercase tracking-[0.3em] text-cyan">
              Featured projects
            </p>
            <h2 data-head className="mt-5 max-w-2xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              Trailers, brand films and animation that shipped.
            </h2>
          </div>
          <a
            data-head
            href="https://www.behance.net/hashir11"
            target="_blank"
            rel="noreferrer"
            className="shrink-0 text-sm font-medium text-fog transition-colors hover:text-snow"
          >
            All work on Behance →
          </a>
        </div>

        <div data-head className="mt-10 flex flex-wrap gap-2" role="group" aria-label="Filter projects by category">
          {CATEGORIES.map((c) => {
            const on = c === filter
            return (
              <button
                key={c}
                onClick={() => setFilter(c)}
                aria-pressed={on}
                className={
                  'btn-grad rounded-full border px-4 py-2 text-xs font-medium transition-colors ' +
                  (on
                    ? 'border-violet bg-violet text-onmedia'
                    : 'border-edge text-fog hover:border-violet/60 hover:text-snow')
                }
              >
                {c}
              </button>
            )
          })}
        </div>

        <div ref={grid} className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-live="polite">
          {visible.map((p) => (
            <a
              key={p.slug}
              data-card
              href={p.link}
              target="_blank"
              rel="noreferrer"
              aria-label={`${p.title}, ${p.category} ${p.year}. Opens on Behance`}
              className="group relative block overflow-hidden rounded-2xl border border-edge bg-navy-900 transition-[border-color,box-shadow] duration-500 hover:border-violet/70 hover:shadow-[0_1.5rem_4rem_-1.5rem_rgb(139_92_246_/_0.55)]"
            >
              <div className="aspect-[404/316] overflow-hidden">
                <img
                  src={`/projects/${p.slug}.webp`}
                  alt=""
                  width={p.w}
                  height={p.h}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.07]"
                />
              </div>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-scrim via-scrim/30 to-transparent opacity-90 transition-opacity duration-500 group-hover:opacity-100" />

              <span className="absolute left-4 top-4 rounded-full bg-scrim/70 px-3 py-1 text-[11px] font-medium text-onmedia backdrop-blur">
                {p.category}
              </span>
              <span
                aria-hidden="true"
                className="absolute right-4 top-4 flex size-9 -translate-y-1 items-center justify-center rounded-full bg-violet text-sm text-onmedia opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100"
              >
                ↗
              </span>

              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="text-xs text-cyan">{p.year}</p>
                <h3 className="mt-1 text-lg font-semibold leading-snug text-onmedia">{p.title}</h3>
                <p className="mt-1 max-h-0 overflow-hidden text-sm text-onmedia/75 opacity-0 transition-all duration-500 group-hover:max-h-12 group-hover:opacity-100">
                  {p.description} · View on Behance
                </p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
