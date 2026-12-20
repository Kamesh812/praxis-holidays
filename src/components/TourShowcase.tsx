import { useCallback, useEffect, useRef, useState } from 'react'
import { TOURS, TOURS_CTA, TOURS_H1, site } from '../data/content'
import { dims } from '../data/images'

const Chevron = ({ dir }: { dir: 1 | -1 }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    {dir === 1 ? <path d="M5 12h14M13 6l6 6-6 6" /> : <path d="M19 12H5M11 6l-6 6 6 6" />}
  </svg>
)

/** "From 105,000 INR" → label "From" + amount "105,000 INR" (same text, styled in two parts). */
function splitPrice(price: string): [string, string] {
  const m = price.match(/^(\S+)\s+(.*)$/)
  return m ? [m[1], m[2]] : ['', price]
}

export function TourShowcase() {
  const track = useRef<HTMLUListElement>(null)
  const [bar, setBar] = useState({ size: 0.3, at: 0 })
  const [edges, setEdges] = useState({ start: true, end: false })

  const measure = useCallback(() => {
    const el = track.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    const size = el.scrollWidth > 0 ? Math.min(1, el.clientWidth / el.scrollWidth) : 1
    setBar({ size, at: max > 0 ? (el.scrollLeft / max) * (1 - size) : 0 })
    setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft >= max - 4 })
  }, [])

  useEffect(() => {
    const el = track.current
    if (!el) return
    measure()
    el.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      el.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
    }
  }, [measure])

  const go = (dir: 1 | -1) => {
    const el = track.current
    if (!el) return
    const card = el.querySelector<HTMLElement>('.tc-card')
    const step = card ? card.offsetWidth + parseFloat(getComputedStyle(el).columnGap || '0') : el.clientWidth * 0.8
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollBy({ left: dir * step, behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <section className="section tours" id="tours" aria-labelledby="tours-h1">
      <div className="wrap">
        <h1 id="tours-h1" className="display tours-h1" data-reveal>
          {TOURS_H1}
        </h1>
      </div>

      <div className="tc-shell" data-reveal>
        <ul className="tc-track" ref={track} tabIndex={0} aria-label="Featured tours">
          {TOURS.map((t) => {
            const [from, amount] = splitPrice(t.price)
            return (
              <li className="tc-card" key={t.href}>
                <div className="tc-media">
                  <img src={t.image} alt="" loading="lazy" decoding="async" {...dims(t.image)} />
                  <span className="tc-badge">
                    <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                      <circle cx="12" cy="12" r="8.5" />
                      <path d="M12 7.5V12l3 2" />
                    </svg>
                    {t.duration}
                  </span>
                </div>
                <div className="tc-body">
                  <h3 className="tc-title">
                    <a href={site(t.href)}>{t.title}</a>
                  </h3>
                  <p className="tc-route">
                    <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
                      <circle cx="12" cy="10" r="2.3" />
                    </svg>
                    <span>{t.covered}</span>
                  </p>
                  <div className="tc-foot">
                    <p className="tc-price">
                      <span className="tc-from">{from}</span> <span className="tc-amount">{amount}</span>
                    </p>
                    <span className="tc-go" aria-hidden="true">
                      <Chevron dir={1} />
                    </span>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="wrap tc-controls" data-reveal>
        <div className="tc-progress" aria-hidden="true">
          <span style={{ width: `${bar.size * 100}%`, transform: `translateX(${(bar.at / bar.size) * 100}%)` }} />
        </div>
        <div className="tc-arrows">
          <button type="button" onClick={() => go(-1)} disabled={edges.start} aria-label="Featured tours: previous">
            <Chevron dir={-1} />
          </button>
          <button type="button" onClick={() => go(1)} disabled={edges.end} aria-label="Featured tours: next">
            <Chevron dir={1} />
          </button>
        </div>
      </div>

      <div className="wrap center" data-reveal>
        <a className="btn btn-dark" href={site(TOURS_CTA.href)}>
          {TOURS_CTA.label}
        </a>
      </div>
    </section>
  )
}
