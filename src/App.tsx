// v2 (premium dark). Built so far: header, hero, about, expertise, projects, showreel, experience & skills, contact.
// The earlier Timeline-concept components are kept in src/components/ for reference.
import Header from './hero/Header'
import Hero from './hero/Hero'
import About from './about/About'
import Expertise from './about/Expertise'
import Projects from './projects/Projects'
import Showreel from './showreel/Showreel'
import BestWork from './work/BestWork'
import UiuxComingSoon from './uiux/UiuxComingSoon'
import Experience from './experience/Experience'
import Contact from './contact/Contact'

export default function App() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <About />
        <Expertise />
        <Projects />
        <Showreel />
        <BestWork />
        <UiuxComingSoon />
        <Experience />
        <Contact />
      </main>
    </>
  )
}
