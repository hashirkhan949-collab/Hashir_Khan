import { useState } from 'react'
import { motion, useMotionValueEvent, useScroll, useSpring } from 'framer-motion'
import { SECTIONS, toTimecode } from '../data'

export default function TimelineBar() {
  const { scrollYProgress } = useScroll()
  const smooth = useSpring(scrollYProgress, { stiffness: 200, damping: 30, mass: 0.4 })
  const [tc, setTc] = useState('00:00:00')

  useMotionValueEvent(scrollYProgress, 'change', (v) => setTc(toTimecode(v)))

  const jump = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-ink/80 backdrop-blur">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 py-2 text-xs sm:px-8">
        <span className="font-serif text-lg italic text-paper sm:text-xl">Hashir Ahmed Khan</span>
        <span className="tabular-nums text-amber" aria-label="Timecode">{tc}</span>
        <nav className="hidden gap-5 text-mute sm:flex" aria-label="Sections">
          {SECTIONS.map((s) => (
            <button key={s.id} onClick={() => jump(s.id)} className="uppercase tracking-widest transition-colors hover:text-amber">
              {s.label}
            </button>
          ))}
        </nav>
      </div>
      {/* work-area bar: playhead + section markers */}
      <div className="relative h-3 border-t border-line bg-indigo-deep">
        {SECTIONS.map((s, i) => (
          <span
            key={s.id}
            className="absolute top-0 h-full w-px bg-line"
            style={{ left: `${(i / SECTIONS.length) * 100}%` }}
          />
        ))}
        <motion.div
          className="absolute inset-y-0 left-0 w-full origin-left bg-amber/30"
          style={{ scaleX: smooth }}
        />
        <Playhead progress={smooth} />
      </div>
    </header>
  )
}

function Playhead({ progress }: { progress: ReturnType<typeof useSpring> }) {
  const [left, setLeft] = useState(0)
  useMotionValueEvent(progress, 'change', (v) => setLeft(v * 100))
  return (
    <div
      className="absolute -top-1 h-5 w-0 border-x-[5px] border-x-transparent border-t-[7px] border-t-amber"
      style={{ left: `${left}%`, transform: 'translateX(-5px)' }}
    />
  )
}
