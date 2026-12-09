import { motion } from 'framer-motion'

type Props = { id: string; index: string; title: string; note: string }

function Composition({ id, index, title, note }: Props) {
  return (
    <section id={id} className="mx-auto max-w-[1400px] px-4 py-32 sm:px-8">
      <p className="text-xs uppercase tracking-[0.3em] text-amber">Composition {index}</p>
      <motion.h2
        className="mt-3 font-serif text-5xl italic sm:text-7xl"
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-20%' }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        {title}
      </motion.h2>
      <p className="mt-4 max-w-xl text-sm text-mute">{note}</p>
      <div className="mt-12 grid gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="aspect-[4/3] border border-line bg-indigo-deep/60 p-4 text-[10px] uppercase tracking-widest text-mute">
            Case study {n} — add from Behance
          </div>
        ))}
      </div>
    </section>
  )
}

export const UiUx = () => (
  <Composition id="uiux" index="02" title="UI / UX design" note="Interfaces, flows and design systems. Case studies will be added from Behance." />
)

export const Game = () => (
  <Composition id="game" index="03" title="Game design" note="Game UI, concept and motion for games. Material will be added from Behance." />
)
