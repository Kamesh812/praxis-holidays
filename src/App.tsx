import { useCallback, useState } from 'react'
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
import { EnquiryModal } from './components/EnquiryModal'
import { SITE } from './data/content'

const WHATSAPP_ICON = '/images/theme/WhatsApp_icon.png'

export default function App() {
  const [enquiryOpen, setEnquiryOpen] = useState(false)
  const openEnquiry = useCallback(() => setEnquiryOpen(true), [])
  useReveal()

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header onEnquire={openEnquiry} />
      <main id="main">
        <Hero onEnquire={openEnquiry} />
        <TourShowcase />
        <WhyUs />
        <TopDestinations />
        <WhenWhere />
        <Experiences />
        <Articles />
        <CtaBand onEnquire={openEnquiry} />
        <Reviews />
      </main>
      <Footer onEnquire={openEnquiry} />
      <a className="wa-float" href={SITE.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Chat with Praxis Holidays on WhatsApp">
        <img src={WHATSAPP_ICON} alt="" width="56" height="56" />
      </a>
      <EnquiryModal open={enquiryOpen} onClose={() => setEnquiryOpen(false)} />
    </>
  )
}
