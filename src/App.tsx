import { useCallback, useEffect, useState } from 'react'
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
import { ENQUIRE } from './data/content'

export default function App() {
  const [enquiryOpen, setEnquiryOpen] = useState(false)
  const openEnquiry = useCallback(() => setEnquiryOpen(true), [])
  useReveal()

  // Links that used to open the original website's contact or tour pages now point to #enquire:
  // they open the enquiry form here instead.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      if ((e.target as Element | null)?.closest?.(`a[href="${ENQUIRE}"]`)) {
        e.preventDefault()
        setEnquiryOpen(true)
      }
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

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
      <EnquiryModal open={enquiryOpen} onClose={() => setEnquiryOpen(false)} />
    </>
  )
}
