import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { BEST_WORK } from '../content'
import { loadYouTube, youTubeId, type YTPlayer } from './youtube'
import VideoModal from './VideoModal'

gsap.registerPlugin(ScrollTrigger)

const VIDEOS = BEST_WORK.map((v, i) => ({ ...v, id: youTubeId(v.url), number: String(i + 1).padStart(2, '0') }))
type Video = (typeof VIDEOS)[number]

export default function BestWork() {
  const root = useRef<HTMLElement>(null)
  const [active, setActive] = useState<string | null>(null) // card currently previewing
  const [open, setOpen] = useState<Video | null>(null)

  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('[data-head]', {
          y: 36, opacity: 0, duration: 1, stagger: 0.1, ease: 'expo.out',
          scrollTrigger: { trigger: root.current, start: 'top 75%', once: true },
        })
        gsap.from('[data-card]', {
          y: 48, opacity: 0, duration: 0.9, stagger: 0.12, ease: 'expo.out',
          scrollTrigger: { trigger: '[data-grid]', start: 'top 85%', once: true },
        })
      }, root)
      return () => ctx.revert()
    })
    return () => mm.revert()
  }, [])

  return (
    <section id="best-work" ref={root} className="scroll-mt-16 border-t border-edge/60 py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <p data-head className="text-xs font-medium uppercase tracking-[0.3em] text-cyan">Best work</p>
        <h2 data-head className="mt-5 max-w-2xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
          Selected Work
        </h2>
        <p data-head className="mt-5 max-w-xl text-base leading-relaxed text-fog">
          A collection of visuals, stories and experiences crafted to move people.
        </p>

        <ul data-grid className="mt-14 grid gap-6 sm:grid-cols-2 lg:gap-8">
          {VIDEOS.map((v) => (
            <li key={v.id} data-card>
              <VideoCard
                video={v}
                previewing={active === v.id && !open}
                onPreview={(on) => setActive((cur) => (on ? v.id : cur === v.id ? null : cur))}
                onOpen={() => {
                  setActive(null)
                  setOpen(v)
                }}
              />
            </li>
          ))}
        </ul>
      </div>
      {open && <VideoModal id={open.id} url={open.url} label={open.label} onClose={() => setOpen(null)} />}
    </section>
  )
}

type CardProps = { video: Video; previewing: boolean; onPreview: (on: boolean) => void; onOpen: () => void }

function VideoCard({ video, previewing, onPreview, onOpen }: CardProps) {
  const host = useRef<HTMLDivElement>(null)
  const player = useRef<YTPlayer | null>(null)
  const ready = useRef(false)
  const [visible, setVisible] = useState(false) // preview frame shown over the poster
  const hoverable = useRef(true)

  useEffect(() => {
    hoverable.current = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  }, [])

  // create the player only the first time this card is previewed
  const ensurePlayer = useCallback(async () => {
    if (player.current || !host.current) return
    const YT = await loadYouTube()
    if (player.current || !host.current) return
    const mount = document.createElement('div')
    host.current.appendChild(mount)
    player.current = new YT.Player(mount, {
      videoId: video.id,
      host: 'https://www.youtube-nocookie.com',
      playerVars: { autoplay: 0, mute: 1, controls: 0, disablekb: 1, fs: 0, rel: 0, playsinline: 1, iv_load_policy: 3, modestbranding: 1 },
      events: {
        onReady: () => {
          ready.current = true
          player.current?.mute()
          sync.current()
        },
        onStateChange: (e) => {
          if (e.data === 1) setVisible(true) // only reveal once real frames are playing
        },
      },
    })
  }, [video.id])

  const sync = useRef(() => {})
  // refreshed after each render so player callbacks always see the latest `previewing`
  useLayoutEffect(() => {
    sync.current = () => {
      const p = player.current
      if (!p || !ready.current) return
      if (previewing) {
        p.seekTo(0, true)
        p.playVideo()
      } else {
        p.pauseVideo()
        p.seekTo(0, true)
        setVisible(false)
      }
    }
  })


  useEffect(() => {
    if (previewing) void ensurePlayer()
    sync.current()
  }, [previewing, ensurePlayer])

  useEffect(() => () => player.current?.destroy(), [])

  return (
    <div
      className="group relative"
      onPointerEnter={(e) => e.pointerType === 'mouse' && onPreview(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && onPreview(false)}
    >
      <button
        type="button"
        onClick={() => {
          // touch: first tap previews, second tap opens the player
          if (!hoverable.current && !previewing) return onPreview(true)
          onOpen()
        }}
        onFocus={() => onPreview(true)}
        onBlur={() => onPreview(false)}
        aria-label={`Play ${video.label}`}
        className="relative block aspect-video w-full overflow-hidden rounded-2xl border border-edge/70 bg-panel text-left transition-colors duration-500 group-hover:border-violet/60"
      >
        <img
          src={`https://i.ytimg.com/vi/${video.id}/${video.thumb ?? 'maxresdefault'}.jpg`}
          onLoad={(e) => {
            // YouTube serves a 120px grey placeholder when no maxres thumbnail exists
            const img = e.currentTarget
            if (img.naturalWidth < 200) img.src = `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`
          }}
          onError={(e) => {
            const img = e.currentTarget
            if (!img.src.includes('hqdefault')) img.src = `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`
          }}
          style={{ objectViewBox: video.thumbView }}
          alt=""
          loading="lazy"
          width={1280}
          height={720}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.03]"
        />
        {/* preview player: oversized + clipped so YouTube chrome stays outside the card */}
        <div
          ref={host}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-[-12%] transition-opacity duration-500 [&>iframe]:h-full [&>iframe]:w-full ${visible && previewing ? 'opacity-100' : 'opacity-0'}`}
        />
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-scrim/85 via-scrim/10 to-transparent" />
        <span className="pointer-events-none absolute inset-x-5 bottom-5 flex items-end justify-between sm:inset-x-6 sm:bottom-6">
          <span>
            <span className="block text-xs tabular-nums tracking-[0.3em] text-cyan">{video.number}</span>
            <span className="mt-1 block text-lg font-semibold text-onmedia sm:text-xl">
              <span className="hover-gradient-text [--color-snow:var(--color-onmedia)]">{video.label}</span>
            </span>
          </span>
          <span className="grid h-11 w-11 place-items-center rounded-full border border-onmedia/30 bg-scrim/50 backdrop-blur transition-colors duration-500 group-hover:border-cyan">
            <svg viewBox="0 0 24 24" className="ml-0.5 h-4 w-4 fill-onmedia" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
          </span>
        </span>
      </button>
    </div>
  )
}
