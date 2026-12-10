export type Theme = 'dark' | 'light'
export const THEME_KEY = 'portfolio-theme'

export const currentTheme = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

/** Switch theme, persist it, and cross-fade colours briefly (skipped for reduced motion). */
export function setTheme(next: Theme) {
  const root = document.documentElement
  const animate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (animate) root.classList.add('theme-switching')
  root.dataset.theme = next
  try {
    localStorage.setItem(THEME_KEY, next)
  } catch {
    // private mode: theme still applies for this visit
  }
  if (animate) window.setTimeout(() => root.classList.remove('theme-switching'), 400)
}
