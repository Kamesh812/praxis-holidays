import { useEffect, useRef, useState } from 'react'
import { WHEN_WHERE_HEADING, site } from '../data/content'
import { dims } from '../data/images'
import { DEFAULT_MONTH, MONTHS, WHEN_WHERE } from '../data/travel'
import { useMedia } from '../hooks/useMedia'
import { Rail } from './Rail'

export function WhenWhere() {
  const [month, setMonth] = useState(DEFAULT_MONTH)
  const [country, setCountry] = useState<string | null>(null)

  const data = WHEN_WHERE[month]
  const tours = country === null ? data.all : (data.countries.find((c) => c.name === country)?.tours ?? [])

  // Automatic right-to-left movement of the tour cards (see motion/autoMarquee.ts).
  const panel = useRef<HTMLDivElement>(null)
  const reduce = useMedia('(prefers-reduced-motion: reduce)')
  // How many leading cards to repeat after the last one so the loop joins seamlessly;
  // 0 when the cards fit on screen (then nothing moves and nothing is copied).
  const [copies, setCopies] = useState(0)
  const loop = copies > 0
  const [stopped, setStopped] = useState(false) // the visitor's pause button

  useEffect(() => {
    const rail = panel.current?.querySelector<HTMLElement>('.rail')
    if (!rail || reduce) {
      setCopies(0)
      return
    }
    const check = () => {
      const items = [...rail.querySelectorAll<HTMLElement>(':scope > li:not([data-copy])')]
      if (!items.length) return setCopies(0)
      const x0 = items[0].offsetLeft
      const last = items[items.length - 1]
      if (last.offsetLeft + last.offsetWidth - x0 <= rail.clientWidth + 1) return setCopies(0)
      // Enough leading cards to fill the visible width plus one more.
      const need = rail.clientWidth + items[0].offsetWidth
      const n = items.findIndex((li) => li.offsetLeft - x0 >= need)
      setCopies(n === -1 ? items.length : n + 1)
    }
    check()
    const ro = new ResizeObserver(check)
    ro.observe(rail)
    return () => ro.disconnect()
  }, [month, country, reduce])

  useEffect(() => {
    const wrap = panel.current?.querySelector<HTMLElement>('.rail-wrap')
    const rail = wrap?.querySelector<HTMLElement>('.rail')
    const firstCopy = rail?.querySelector<HTMLElement>(':scope > li[data-copy]')
    if (!wrap || !rail || !firstCopy || !loop || reduce || stopped) return
    let stop: (() => void) | undefined
    let cancelled = false
    import('../motion/autoMarquee').then((m) => {
      if (!cancelled) stop = m.startAutoMarquee(wrap, rail, firstCopy)
    })
    return () => {
      cancelled = true
      stop?.()
    }
  }, [loop, reduce, stopped, month, country])

  return (
    <section className="section when" id="when-where" aria-labelledby="when-h">
      <div className="wrap">
        <h2 id="when-h" className="display" data-reveal>
          {WHEN_WHERE_HEADING}
        </h2>

        <div className="months" role="tablist" aria-label="Month of travel" data-reveal>
          {MONTHS.map((m, n) => (
            <button
              key={m}
              type="button"
              role="tab"
              id={`tab-${m}`}
              aria-selected={month === n}
              aria-controls="when-panel"
              className={month === n ? 'is-on' : ''}
              onClick={() => {
                setMonth(n)
                setCountry(null)
              }}
            >
              <span className="m-name">{m}</span>
              <span className="m-count">{WHEN_WHERE[n].places} Places</span>
            </button>
          ))}
        </div>

        {data.countries.length > 0 && (
          <div className="chips" role="group" aria-label="Filter by country" data-reveal>
            <button type="button" aria-pressed={country === null} className={country === null ? 'is-on' : ''} onClick={() => setCountry(null)}>
              All - {data.places}
            </button>
            {data.countries.map((c) => (
              <button
                key={c.name}
                type="button"
                aria-pressed={country === c.name}
                className={country === c.name ? 'is-on' : ''}
                onClick={() => setCountry(c.name)}
              >
                {c.name} - {c.count}
              </button>
            ))}
          </div>
        )}

        <div id="when-panel" role="tabpanel" aria-labelledby={`tab-${MONTHS[month]}`} ref={panel}>
          {tours.length === 0 ? (
            <p className="empty">No Tour Found!</p>
          ) : (
            <Rail
              label={`Tours for ${MONTHS[month]}${country ? `, ${country}` : ''}`}
              key={`${month}-${country}`}
              extra={
                loop && !reduce ? (
                  <button
                    type="button"
                    className="rail-pause"
                    aria-pressed={stopped}
                    aria-label={stopped ? 'Play automatic tour scrolling' : 'Pause automatic tour scrolling'}
                    onClick={() => setStopped((s) => !s)}
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor">
                      {stopped ? <path d="M8 5.5v13l11-6.5z" /> : <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />}
                    </svg>
                  </button>
                ) : undefined
              }
            >
              {tours.map((t) => (
                <li className="wcard" key={t.slug}>
                  <a href={site(`/tours/${t.slug}`)}>
                    <img src={t.image} alt="" loading="lazy" decoding="async" {...dims(t.image)} />
                    <span>{t.title}</span>
                  </a>
                </li>
              ))}
              {/* Hidden copy for a seamless loop: not announced, not focusable, never prerendered. */}
              {loop &&
                !reduce &&
                tours.slice(0, copies).map((t) => (
                  <li className="wcard" key={`${t.slug}~copy`} data-copy="" aria-hidden="true" inert>
                    <a href={site(`/tours/${t.slug}`)} tabIndex={-1}>
                      {/* Same images as the first cards, already loaded: no lazy pop-in at the join. */}
                      <img src={t.image} alt="" decoding="async" {...dims(t.image)} />
                      <span>{t.title}</span>
                    </a>
                  </li>
                ))}
            </Rail>
          )}
        </div>
      </div>
    </section>
  )
}
