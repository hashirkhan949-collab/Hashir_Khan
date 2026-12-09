// YouTube video id of the showreel (from https://youtu.be/72naucgTrNs).
// Other project videos also come from YouTube: set `youtubeId` on each project below.
export const SHOWREEL_ID = '72naucgTrNs'

export const FPS = 24
export const DURATION_SECONDS = 90

export type Section = { id: string; label: string; tc: string }

export const SECTIONS: Section[] = [
  { id: 'reel', label: 'Reel', tc: '00:00' },
  { id: 'work', label: 'Motion', tc: '00:18' },
  { id: 'uiux', label: 'UI/UX', tc: '00:42' },
  { id: 'game', label: 'Game', tc: '01:06' },
  { id: 'contact', label: 'Contact', tc: '01:24' },
]

export type Project = {
  id: string
  title: string
  year: string
  track: number
  start: number // % of the track where the clip begins
  length: number // % width of the clip
  color: string
  blurb: string
  url: string // Behance link, to be filled in
  youtubeId?: string // optional YouTube video for the case-study overlay
}

export const PROJECTS: Project[] = [
  { id: 'p1', youtubeId: 'mUEk85qval8', title: 'Project One', year: '2025', track: 0, start: 2, length: 38, color: '#ffb62e', blurb: 'Brand motion package. Replace with real Behance project.', url: 'https://www.behance.net/hashir11' },
  { id: 'p2', youtubeId: 'gGVFJD1hDBM', title: 'Project Two', year: '2025', track: 1, start: 22, length: 34, color: '#7c6cff', blurb: 'Title sequence and kinetic type. Replace with real Behance project.', url: 'https://www.behance.net/hashir11' },
  { id: 'p3', youtubeId: 'EXv2ci33Crk', title: 'Project Three', year: '2024', track: 2, start: 8, length: 30, color: '#ff6b8b', blurb: 'Social ad series. Replace with real Behance project.', url: 'https://www.behance.net/hashir11' },
  { id: 'p4', youtubeId: 'bZO5s_Tp6s0', title: 'Project Four', year: '2024', track: 0, start: 48, length: 40, color: '#38d6c4', blurb: 'Explainer animation. Replace with real Behance project.', url: 'https://www.behance.net/hashir11' },
  { id: 'p5', title: 'Project Five', year: '2023', track: 2, start: 50, length: 36, color: '#ffb62e', blurb: 'Logo animation set. Replace with real Behance project.', url: 'https://www.behance.net/hashir11' },
]

export function toTimecode(progress: number) {
  const totalFrames = Math.round(progress * DURATION_SECONDS * FPS)
  const f = totalFrames % FPS
  const s = Math.floor(totalFrames / FPS) % 60
  const m = Math.floor(totalFrames / FPS / 60)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(m)}:${p(s)}:${p(f)}`
}
