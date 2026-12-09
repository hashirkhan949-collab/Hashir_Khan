import TimelineBar from './components/TimelineBar'
import Hero from './components/Hero'
import Work from './components/Work'
import { UiUx, Game } from './components/Placeholders'
import Contact from './components/Contact'

export default function App() {
  return (
    <>
      <TimelineBar />
      <main>
        <Hero />
        <Work />
        <UiUx />
        <Game />
        <Contact />
      </main>
    </>
  )
}
