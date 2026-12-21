import { useReveal } from './hooks/useReveal'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { TourShowcase } from './components/TourShowcase'
import { WhyUs } from './components/WhyUs'
import { TopDestinations } from './components/TopDestinations'
import { WhenWhere } from './components/WhenWhere'
import { Experiences } from './components/Experiences'
import { Articles } from './components/Articles'
import { CtaBand } from './components/CtaBand'
import { Reviews } from './components/Reviews'
import { Footer } from './components/Footer'

export default function App() {
  useReveal()

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Hero />
        <TourShowcase />
        <WhyUs />
        <TopDestinations />
        <WhenWhere />
        <Experiences />
        <Articles />
        <CtaBand />
        <Reviews />
      </main>
      <Footer />
    </>
  )
}
