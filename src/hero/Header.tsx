import { LINKS } from '../content'

const NAV = [
  { href: '#about', label: 'About' },
  { href: '#work', label: 'Work' },
  { href: '#experience', label: 'Experience' },
  { href: '#contact', label: 'Contact' },
]

export default function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-edge/60 bg-navy-950/75 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
        <a href="#top" className="text-sm font-semibold tracking-[0.2em] text-snow" aria-label="Hashir Ahmed Khan, home">
          HAK
        </a>
        <nav aria-label="Sections" className="flex items-center gap-4 text-xs text-fog sm:gap-8">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="transition-colors hover:text-snow">
              {n.label}
            </a>
          ))}
          <a
            href={LINKS.behance}
            target="_blank"
            rel="noreferrer"
            className="hidden rounded-full border border-edge px-4 py-2 font-medium text-snow transition-colors hover:border-violet hover:bg-violet/15 sm:block"
          >
            Behance
          </a>
        </nav>
      </div>
    </header>
  )
}
