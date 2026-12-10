import { useLayoutEffect, useRef, type RefObject } from 'react'
import gsap from 'gsap'

// Diagonal flowing ribbon: many thin violet→cyan hairlines that wave and twist.
// The SVG works in the hero's real pixel space so the portrait cut-out (head and
// torso) lines up with the photo at every viewport size. The ribbon sits BEHIND
// the portrait and is also removed wherever the figure is, so it can never tint
// the face.

const LINE_COUNT = 30
const SAMPLES = 56
const LOOP_SECONDS = 18
const TAU = Math.PI * 2

// Figure geometry inside the 1254×1254 source photo (measured from the asset).
const SRC = 1254
const HEAD = { cx: 530, cy: 330, rx: 215, ry: 270 }
const TORSO_TOP = 520
const OBJECT_POSITION_Y = 0.2 // matches `object-[50%_20%]` on the <img>

type Box = { w: number; h: number }
type Cutout = { head: { cx: number; cy: number; rx: number; ry: number }; torso: { x: number; y: number; w: number; h: number } } | null

const laneOpacity = (i: number) => 0.16 + 0.42 * (1 - Math.abs(i / (LINE_COUNT - 1) - 0.5) * 2)
const LANES = Array.from({ length: LINE_COUNT }, (_, i) => i)

/** Ribbon centre line runs from the lower-left corner to the upper-right corner. */
function linePath(index: number, phase: number, { w, h }: Box): string {
  const sx = -0.04 * w
  const sy = 0.94 * h
  const dx = 1.08 * w
  const dy = -0.88 * h
  const len = Math.hypot(dx, dy)
  const nx = -dy / len
  const ny = dx / len
  const scale = Math.min(w / 1920, h / 1080)
  const width = 150 * scale
  const amp = 52 * scale
  const lane = index / (LINE_COUNT - 1) - 0.5

  let d = ''
  for (let s = 0; s <= SAMPLES; s++) {
    const u = s / SAMPLES
    const envelope = 0.2 + 0.8 * Math.sin(Math.PI * u)
    const twist = Math.cos(TAU * u * 1.1 - phase)
    const wave = Math.sin(TAU * u * 1.35 + phase + index * 0.05)
    const offset = lane * width * envelope * twist + amp * wave * envelope
    d += `${s === 0 ? 'M' : 'L'}${(sx + dx * u + nx * offset).toFixed(1)} ${(sy + dy * u + ny * offset).toFixed(1)}`
  }
  return d
}

/** Map the figure's head/torso from photo space into hero space (object-fit: cover). */
function measureCutout(img: HTMLImageElement | null, host: SVGSVGElement): Cutout {
  if (!img) return null
  const r = img.getBoundingClientRect()
  const hr = host.getBoundingClientRect()
  if (r.width === 0 || r.height === 0) return null
  const scale = Math.max(r.width / SRC, r.height / SRC)
  const ox = r.left - hr.left + (r.width - SRC * scale) * 0.5
  const oy = r.top - hr.top + (r.height - SRC * scale) * OBJECT_POSITION_Y
  return {
    head: { cx: ox + HEAD.cx * scale, cy: oy + HEAD.cy * scale, rx: HEAD.rx * scale, ry: HEAD.ry * scale },
    torso: { x: ox + 150 * scale, y: oy + TORSO_TOP * scale, w: SRC * scale, h: SRC * scale },
  }
}

type Props = { portraitRef: RefObject<HTMLImageElement | null> }

export default function WaveRibbon({ portraitRef }: Props) {
  const svg = useRef<SVGSVGElement>(null)

  useLayoutEffect(() => {
    const root = svg.current
    if (!root) return
    const paths = Array.from(root.querySelectorAll<SVGPathElement>('[data-lane]'))
    const head = root.querySelector<SVGEllipseElement>('[data-cut-head]')
    const torso = root.querySelector<SVGRectElement>('[data-cut-torso]')
    const maskBg = root.querySelector<SVGRectElement>('[data-mask-bg]')
    const state = { phase: 0 }
    let box: Box = { w: 1920, h: 1080 }

    const render = () => paths.forEach((p, i) => p.setAttribute('d', linePath(i, state.phase, box)))

    const layout = () => {
      const { width, height } = root.getBoundingClientRect()
      if (width === 0 || height === 0) return
      box = { w: width, h: height }
      root.setAttribute('viewBox', `0 0 ${width} ${height}`)
      maskBg?.setAttribute('width', String(width))
      maskBg?.setAttribute('height', String(height))
      const cut = measureCutout(portraitRef.current, root)
      if (cut && head && torso) {
        head.setAttribute('cx', String(cut.head.cx))
        head.setAttribute('cy', String(cut.head.cy))
        head.setAttribute('rx', String(cut.head.rx))
        head.setAttribute('ry', String(cut.head.ry))
        torso.setAttribute('x', String(cut.torso.x))
        torso.setAttribute('y', String(cut.torso.y))
        torso.setAttribute('width', String(cut.torso.w))
        torso.setAttribute('height', String(cut.torso.h))
      }
      render()
    }

    layout()
    const ro = new ResizeObserver(layout)
    ro.observe(root)
    if (portraitRef.current) {
      ro.observe(portraitRef.current)
      portraitRef.current.addEventListener('load', layout)
    }

    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // seamless loop: phase 0 → 2π maps back onto itself
      const tl = gsap.timeline({ repeat: -1 })
      tl.to(state, { phase: TAU, duration: LOOP_SECONDS, ease: 'none', onUpdate: render })
      const io = new IntersectionObserver(([entry]) => (entry?.isIntersecting ? tl.resume() : tl.pause()))
      io.observe(root)
      return () => {
        io.disconnect()
        tl.kill()
      }
    })

    const img = portraitRef.current
    return () => {
      ro.disconnect()
      img?.removeEventListener('load', layout)
      mm.revert()
    }
  }, [portraitRef])

  return (
    <svg ref={svg} aria-hidden="true" data-ribbon className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1920 1080">
      <defs>
        <linearGradient id="ribbonInk" gradientUnits="objectBoundingBox" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#8b5cf6" stopOpacity="0" />
          <stop offset="0.12" stopColor="#8b5cf6" stopOpacity="0.85" />
          <stop offset="0.5" stopColor="#7c6cf0" stopOpacity="0.45" />
          <stop offset="0.82" stopColor="#22a6d5" stopOpacity="0.75" />
          <stop offset="1" stopColor="#22a6d5" stopOpacity="0.08" />
        </linearGradient>
        <filter id="ribbonFeather" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
        <mask id="ribbonMask" maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="8000" height="8000">
          <rect data-mask-bg width="1920" height="1080" fill="#fff" />
          {/* figure cut-out: no ribbon anywhere on the head, hair, face or torso */}
          <g filter="url(#ribbonFeather)" fill="#000">
            <ellipse data-cut-head cx="-999" cy="-999" rx="1" ry="1" />
            <rect data-cut-torso x="-999" y="-999" width="1" height="1" rx="120" />
          </g>
        </mask>
      </defs>

      <g mask="url(#ribbonMask)" fill="none" stroke="url(#ribbonInk)" strokeLinecap="round">
        {LANES.map((i) => (
          <path key={i} data-lane d="M0 0" strokeWidth={i % 5 === 2 ? 1.3 : 0.75} opacity={laneOpacity(i)} />
        ))}
      </g>
    </svg>
  )
}
