import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SHOWREEL_ID } from '../content'

gsap.registerPlugin(ScrollTrigger)

export default function Showreel() {
  const root = useRef<HTMLElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const [muted, setMuted] = useState(true)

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
        // the frame opens up from a smaller card as it scrolls in
        gsap.fromTo(
          '[data-reel]',
          { scale: 0.88, borderRadius: '2.5rem' },
          {
            scale: 1,
            borderRadius: '1.5rem',
            ease: 'none',
            scrollTrigger: { trigger: '[data-reel]', start: 'top bottom', end: 'center center', scrub: true },
          },
        )
      }, root)
      return () => ctx.revert()
    })
    return () => mm.revert()
  }, [])

  const toggleSound = () => {
    const func = muted ? 'unMute' : 'mute'
    frame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args: [] }), 'https://www.youtube-nocookie.com')
    setMuted(!muted)
  }

  const src =
    `https://www.youtube-nocookie.com/embed/${SHOWREEL_ID}` +
    `?autoplay=1&mute=1&loop=1&playlist=${SHOWREEL_ID}&controls=0&modestbranding=1&rel=0&playsinline=1&enablejsapi=1`

  return (
    <section id="showreel" ref={root} className="scroll-mt-16 border-t border-edge/60 py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <p data-head className="text-xs font-medium uppercase tracking-[0.3em] text-cyan">
          Showreel
        </p>
        <h2 data-head className="mt-5 max-w-2xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
          Trailers, UI and assets in motion.
        </h2>

        <div data-reel className="reel-frame relative mt-12 aspect-video w-full overflow-hidden rounded-3xl bg-navy-900">
          <img
            src={`https://i.ytimg.com/vi/${SHOWREEL_ID}/maxresdefault.jpg`}
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <iframe
            ref={frame}
            title="Hashir Ahmed Khan showreel"
            src={src}
            loading="lazy"
            allow="autoplay; encrypted-media; picture-in-picture"
            className="pointer-events-none absolute inset-0 h-full w-full"
          />
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-end p-4 sm:p-6">
            <button
              onClick={toggleSound}
              aria-pressed={!muted}
              className="btn-grad rounded-full border border-onmedia/30 bg-scrim/60 px-4 py-2 text-xs font-medium text-onmedia backdrop-blur transition-colors hover:border-cyan hover:text-cyan"
            >
              {muted ? 'Play with sound' : 'Mute'}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
