import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import gsap from 'gsap'
import { loadYouTube, type YTPlayer } from './youtube'

type Props = { id: string; url: string; label: string; onClose: () => void }

export default function VideoModal({ id, url, label, onClose }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const shell = useRef<HTMLDivElement>(null)
  const close = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    let player: YTPlayer | null = null
    let alive = true
    const prevFocus = document.activeElement as HTMLElement | null
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    close.current?.focus()

    void loadYouTube().then((YT) => {
      if (!alive || !host.current) return
      const mount = document.createElement('div')
      host.current.appendChild(mount)
      // opened by a click, so sound is allowed
      player = new YT.Player(mount, {
        videoId: id,
        host: 'https://www.youtube-nocookie.com',
        playerVars: { autoplay: 1, rel: 0, playsinline: 1, modestbranding: 1 },
        events: { onReady: () => player?.playVideo() },
      })
    })

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.fromTo(shell.current, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power2.out' })
      gsap.fromTo('[data-modal-frame]', { scale: 0.94, y: 24 }, { scale: 1, y: 0, duration: 0.6, ease: 'expo.out' })
    }

    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      alive = false
      window.removeEventListener('keydown', onKey)
      player?.pauseVideo()
      player?.destroy()
      document.body.style.overflow = prevOverflow
      prevFocus?.focus()
    }
  }, [id, onClose])

  return createPortal(
    <div
      ref={shell}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-navy-950/90 p-4 backdrop-blur-md sm:p-8"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div data-modal-frame className="w-full max-w-6xl">
        <div className="mb-4 flex items-center justify-between gap-4">
          <p className="text-sm font-medium text-snow">{label}</p>
          <div className="flex items-center gap-3">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-grad rounded-full border border-snow/25 px-4 py-2 text-xs font-medium text-snow transition-colors hover:border-cyan hover:text-cyan"
            >
              Watch on YouTube ↗
            </a>
            <button
              ref={close}
              type="button"
              onClick={onClose}
              aria-label="Close video"
              className="btn-grad grid h-10 w-10 place-items-center rounded-full border border-snow/25 text-snow transition-colors hover:border-violet hover:text-violet"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
        </div>
        <div className="relative aspect-video overflow-hidden rounded-2xl border border-edge bg-black shadow-2xl">
          <div ref={host} className="absolute inset-0 [&>iframe]:h-full [&>iframe]:w-full" />
        </div>
      </div>
    </div>,
    document.body,
  )
}
