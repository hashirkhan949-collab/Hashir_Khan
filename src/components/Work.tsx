import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PROJECTS, type Project } from '../data'

export default function Work() {
  const [open, setOpen] = useState<Project | null>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <section id="work" className="mx-auto max-w-[1400px] px-4 py-32 sm:px-8">
      <p className="text-xs uppercase tracking-[0.3em] text-amber">Composition 01</p>
      <h2 className="mt-3 font-serif text-5xl italic sm:text-7xl">Selected motion</h2>
      <p className="mt-4 max-w-xl text-sm text-mute">
        Every project is a clip on the timeline. Click a clip to open its composition.
      </p>

      <div className="mt-14 border border-line bg-indigo-deep/60">
        {[0, 1, 2].map((track) => (
          <div key={track} className="relative flex h-24 items-stretch border-b border-line last:border-b-0">
            <span className="w-14 shrink-0 border-r border-line p-2 text-[10px] uppercase tracking-widest text-mute sm:w-20">
              V{track + 1}
            </span>
            <div className="relative flex-1">
              {PROJECTS.filter((p) => p.track === track).map((p) => (
                <motion.button
                  key={p.id}
                  layoutId={`clip-${p.id}`}
                  onClick={() => setOpen(p)}
                  whileHover={{ y: -3 }}
                  className="absolute top-3 bottom-3 overflow-hidden px-3 text-left text-xs font-medium text-ink"
                  style={{ left: `${p.start}%`, width: `${p.length}%`, background: p.color }}
                >
                  <span className="block truncate">{p.title}</span>
                  <span className="block text-[10px] opacity-70">{p.year}</span>
                </motion.button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/90 p-4 backdrop-blur"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
          >
            <motion.div
              layoutId={`clip-${open.id}`}
              className="w-full max-w-4xl p-6 text-ink sm:p-10"
              style={{ background: open.color }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-serif text-4xl italic sm:text-6xl">{open.title}</h3>
                <button onClick={() => setOpen(null)} className="text-xs uppercase tracking-widest" aria-label="Close">
                  Close ✕
                </button>
              </div>
              <div className="mt-6 aspect-video w-full bg-ink/80">
                {open.youtubeId ? (
                  <iframe
                    title={open.title}
                    className="h-full w-full"
                    src={`https://www.youtube-nocookie.com/embed/${open.youtubeId}?rel=0`}
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs uppercase tracking-widest text-mute">
                    YouTube video goes here
                  </div>
                )}
              </div>
              <p className="mt-5 max-w-2xl text-sm">{open.blurb}</p>
              <a href={open.url} className="mt-4 inline-block border-b border-ink text-xs uppercase tracking-widest">
                View on Behance →
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
