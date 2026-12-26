import { useLayoutEffect, useRef, type RefObject } from 'react'
import gsap from 'gsap'

/** Filled in by ScrollVideo: seek(0..1) shows the matching moment of the video. */
export type VideoController = { seek: ((progress: number) => void) | null }

type Source = { src: string; media?: string }

type Props = {
  /** First matching source wins (checked once on mount). Encoded all-intra for exact seeks. */
  sources: readonly Source[]
  poster: string
  width: number
  height: number
  controller: RefObject<VideoController>
  label: string
}

const FRAME_EPSILON = 1 / 48 // stay just inside the last frame so it never goes black

/**
 * A muted, never-playing <video> whose currentTime is driven from outside (the About
 * master timeline). The whole file is fetched once into a blob so every frame is
 * buffered before scrubbing; seeks are coalesced so fast scrolling never queues up.
 */
export default function ScrollVideo({ sources, poster, width, height, controller, label }: Props) {
  const video = useRef<HTMLVideoElement>(null)

  useLayoutEffect(() => {
    const el = video.current
    if (!el) return
    const chosen = sources.find((s) => !s.media || window.matchMedia(s.media).matches) ?? sources[sources.length - 1]
    if (!chosen) return

    let pending: number | null = 0
    let blobUrl: string | null = null
    const abort = new AbortController()

    const apply = () => {
      if (pending === null || el.readyState < 1 || el.seeking) return
      const duration = el.duration || 0
      const t = Math.min(Math.max(0, pending * duration), Math.max(0, duration - FRAME_EPSILON))
      pending = null
      if (Math.abs(el.currentTime - t) > 0.001) el.currentTime = t
    }
    el.addEventListener('loadedmetadata', apply, { signal: abort.signal })
    el.addEventListener('seeked', apply, { signal: abort.signal })

    // load once, fully buffered; fall back to streaming the file if fetch fails
    const load = () =>
      fetch(chosen.src, { signal: abort.signal })
        .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
        .then((blob) => {
          blobUrl = URL.createObjectURL(blob)
          el.src = blobUrl
        })
        .catch((err: unknown) => {
          if (err instanceof DOMException && err.name === 'AbortError') return
          el.src = chosen.src
        })

    // the video is MBs; start fetching only when About is about one and a half screens away,
    // so the first page load stays light and the frames are still buffered before scrubbing
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        io.disconnect()
        void load()
      },
      { rootMargin: '150% 0px' },
    )
    io.observe(el)

    const ctrl = controller.current
    ctrl.seek = (progress) => {
      pending = progress
      apply()
    }

    // very slight float so the object never looks pasted on
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.to(el, { y: -8, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 })
    })

    return () => {
      ctrl.seek = null
      io.disconnect()
      abort.abort()
      mm.revert()
      el.removeAttribute('src')
      el.load()
      if (blobUrl) URL.revokeObjectURL(blobUrl)
    }
  }, [sources, controller])

  return (
    <video
      ref={video}
      poster={poster}
      width={width}
      height={height}
      muted
      playsInline
      preload="auto"
      disablePictureInPicture
      disableRemotePlayback
      tabIndex={-1}
      aria-label={label}
      className="video-bleed pointer-events-none mx-auto block h-auto w-full max-w-[44rem] object-contain md:max-h-[64svh]"
    />
  )
}
