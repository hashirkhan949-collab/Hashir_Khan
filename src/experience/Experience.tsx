import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { CAPABILITIES, EXPERIENCE, STATS, TOOLS } from '../content'

gsap.registerPlugin(ScrollTrigger)

const TILT_MAX = 8 // degrees

/** Cursor-driven 3D tilt + glow hot spot for the capability cards (fine pointers only). */
function bindTilt(wrapper: HTMLElement): () => void {
  const card = wrapper.querySelector<HTMLElement>('[data-tilt]')
  if (!card) return () => {}
  gsap.set(card, { transformPerspective: 900, transformStyle: 'preserve-3d' })
  const rx = gsap.quickTo(card, 'rotationX', { duration: 0.45, ease: 'power3.out' })
  const ry = gsap.quickTo(card, 'rotationY', { duration: 0.45, ease: 'power3.out' })
  let rect = wrapper.getBoundingClientRect()

  const enter = () => (rect = wrapper.getBoundingClientRect())
  const move = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const nx = (e.clientX - rect.left) / rect.width // 0..1
    const ny = (e.clientY - rect.top) / rect.height
    ry((nx - 0.5) * 2 * TILT_MAX) // cursor right -> right edge tips away
    rx((0.5 - ny) * 2 * TILT_MAX) // cursor top -> top edge tips away
    wrapper.style.setProperty('--gx', `${nx * 100}%`)
    wrapper.style.setProperty('--gy', `${ny * 100}%`)
  }
  const leave = () => {
    rx(0)
    ry(0)
  }
  wrapper.addEventListener('pointerenter', enter)
  wrapper.addEventListener('pointermove', move, { passive: true })
  wrapper.addEventListener('pointerleave', leave)
  return () => {
    wrapper.removeEventListener('pointerenter', enter)
    wrapper.removeEventListener('pointermove', move)
    wrapper.removeEventListener('pointerleave', leave)
    gsap.set(card, { clearProps: 'transform,transformStyle' })
  }
}

export default function Experience() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const mm = gsap.matchMedia()

    mm.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      const unbind = gsap.utils.toArray<HTMLElement>('[data-cap]', root.current).map(bindTilt)
      return () => unbind.forEach((fn) => fn())
    })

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

        gsap.utils.toArray<HTMLElement>('[data-role]').forEach((el) => {
          gsap.from(el, {
            y: 48,
            opacity: 0,
            duration: 0.9,
            ease: 'expo.out',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          })
        })

        gsap.from('[data-cap]', {
          y: 36,
          opacity: 0,
          duration: 0.8,
          stagger: 0.08,
          ease: 'expo.out',
          scrollTrigger: { trigger: '[data-caps]', start: 'top 85%', once: true },
        })

        // count-up stats
        gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
          const target = Number(el.dataset.count)
          const state = { n: 0 }
          gsap.to(state, {
            n: target,
            duration: 1.6,
            ease: 'power3.out',
            onUpdate: () => (el.textContent = String(Math.round(state.n))),
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          })
        })
      }, root)
      return () => ctx.revert()
    })

    return () => mm.revert()
  }, [])

  return (
    <section id="experience" ref={root} className="scroll-mt-16 overflow-x-clip border-t border-edge/60 py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <p data-head className="text-xs font-medium uppercase tracking-[0.3em] text-cyan">
          Experience and skills
        </p>
        <h2 data-head className="mt-5 max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
          Eight years across game studios and agencies.
        </h2>

        <dl data-head className="mt-12 grid grid-cols-2 gap-6 sm:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="border-l border-violet/60 pl-5">
              <dt className="order-2 mt-1 text-xs uppercase tracking-widest text-fog">{s.label}</dt>
              <dd className="text-4xl font-semibold text-snow">
                <span data-count={s.value}>{s.value}</span>
                {s.suffix}
              </dd>
            </div>
          ))}
        </dl>

        <ol className="mt-16 divide-y divide-edge/60 border-y border-edge/60">
          {EXPERIENCE.map((r) => (
            <li key={r.company} data-role className="grid gap-4 py-8 lg:grid-cols-12 lg:gap-8">
              <div className="lg:col-span-4">
                <h3 className="text-2xl font-semibold">{r.company}</h3>
                <p className="mt-1 text-sm text-fog">{r.place}</p>
                {r.award && (
                  <span className="mt-3 inline-block rounded-full border border-magenta/60 px-3 py-1 text-[11px] font-medium text-snow">
                    {r.award}
                  </span>
                )}
              </div>
              <div className="lg:col-span-8">
                <p className="text-base font-medium text-cyan">{r.role}</p>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-fog">{r.summary}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-20">
          <h3 data-head className="text-xs font-medium uppercase tracking-[0.3em] text-cyan">
            Software and tools
          </h3>
          <ul data-head className="mt-5 flex flex-wrap gap-2">
            {TOOLS.map((t) => (
              <li key={t} className="rounded-full border border-edge px-4 py-2 text-sm text-snow">
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div data-caps className="mt-16 grid auto-rows-fr gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CAPABILITIES.map((c) => (
            // wrapper owns the entrance tween; glow is a sibling layer painted under the card
            <div key={c.title} data-cap className="cap-glow group relative h-full">
              <span aria-hidden="true" className="cap-glow__layer" />
              <div data-tilt className="relative h-full rounded-2xl border border-edge bg-navy-900 p-6 text-left">
                <h3 className="text-base font-semibold">{c.title}</h3>
                <ul className="mt-4 space-y-2 text-sm leading-relaxed text-fog">
                  {c.items.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
