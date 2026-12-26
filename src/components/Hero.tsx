import { Suspense, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import type * as THREE from 'three'
import { SHOWREEL_ID } from '../data'

function MorphText({ progress }: { progress: MotionValue<number> }) {
  const ref = useRef<THREE.Mesh>(null)
  const [word, setWord] = useState('HASHIR')

  useFrame(() => {
    const p = progress.get()
    const m = ref.current
    if (!m) return
    // flip around Y: 0 -> PI. Swap the word at the half-turn.
    m.rotation.y = p * Math.PI
    m.rotation.x = Math.sin(p * Math.PI) * 0.25
    const next = p > 0.5 ? 'MOTION' : 'HASHIR'
    if (next !== word) setWord(next)
    // keep text readable after the flip
    if (p > 0.5) m.rotation.y = (p - 1) * Math.PI
  })

  return (
    <Text
      ref={ref}
      fontSize={1.1}
      letterSpacing={0.04}
      color="#ece9ff"
      outlineWidth={0.012}
      outlineColor="#ffb62e"
      anchorX="center"
      anchorY="middle"
    >
      {word}
    </Text>
  )
}

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] })
  // morph runs across the first 70% of the hero scroll
  const morph = useTransform(scrollYProgress, [0, 0.7], [0, 1], { clamp: true })

  const reelScale = useTransform(scrollYProgress, [0, 1], [1, 1.12])
  const reelOpacity = useTransform(scrollYProgress, [0.6, 1], [0.55, 0.15])
  const [muted, setMuted] = useState(true)
  const frame = useRef<HTMLIFrameElement>(null)

  const toggleSound = () => {
    const func = muted ? 'unMute' : 'mute'
    frame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args: [] }), 'https://www.youtube-nocookie.com')
    setMuted(!muted)
  }

  const src =
    `https://www.youtube-nocookie.com/embed/${SHOWREEL_ID}` +
    `?autoplay=1&mute=1&loop=1&playlist=${SHOWREEL_ID}&controls=0&modestbranding=1&rel=0&playsinline=1&enablejsapi=1`

  return (
    <section id="reel" ref={sectionRef} className="relative h-[220vh]">
      <div className="sticky top-0 h-screen overflow-hidden bg-ink">
        {/* showreel, wiped open by the playhead on load */}
        <motion.div
          className="absolute inset-0"
          style={{ scale: reelScale, opacity: reelOpacity }}
          initial={{ clipPath: 'inset(0 100% 0 0)' }}
          animate={{ clipPath: 'inset(0 0% 0 0)' }}
          transition={{ duration: 1.4, ease: [0.76, 0, 0.24, 1], delay: 0.3 }}
        >
          <iframe
            ref={frame}
            title="Showreel"
            src={src}
            allow="autoplay; encrypted-media; picture-in-picture"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[56.25vw] min-h-screen w-screen min-w-[177.78vh] -translate-x-1/2 -translate-y-1/2"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-indigo-deep/40 to-ink/60" />
        </motion.div>

        {/* wipe playhead line */}
        <motion.div
          className="absolute inset-y-0 w-0.5 bg-amber shadow-[0_0_24px_var(--color-amber)]"
          initial={{ left: '0%', opacity: 1 }}
          animate={{ left: '100%', opacity: 0 }}
          transition={{ duration: 1.4, ease: [0.76, 0, 0.24, 1], delay: 0.3 }}
        />

        {/* 3D morphing typography */}
        <div className="absolute inset-0">
          <Canvas camera={{ position: [0, 0, 5], fov: 45 }} dpr={[1, 1.75]}>
            <Suspense fallback={null}>
              <MorphText progress={morph} />
            </Suspense>
          </Canvas>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between p-4 text-[11px] uppercase tracking-[0.2em] text-mute sm:p-8">
          <span>Motion graphic designer</span>
          <span className="text-amber">Scroll to play ↓</span>
        </div>

        <button
          onClick={toggleSound}
          className="absolute right-4 top-24 border border-line bg-ink/60 px-3 py-1.5 text-[11px] uppercase tracking-widest text-paper backdrop-blur transition-colors hover:border-amber hover:text-amber sm:right-8"
        >
          {muted ? 'Unmute reel' : 'Mute reel'}
        </button>
      </div>
    </section>
  )
}
