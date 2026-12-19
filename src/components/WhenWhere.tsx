import { useState } from 'react'
import { WHEN_WHERE_HEADING, site } from '../data/content'
import { dims } from '../data/images'
import { DEFAULT_MONTH, MONTHS, WHEN_WHERE } from '../data/travel'
import { Rail } from './Rail'

export function WhenWhere() {
  const [month, setMonth] = useState(DEFAULT_MONTH)
  const [country, setCountry] = useState<string | null>(null)

  const data = WHEN_WHERE[month]
  const tours = country === null ? data.all : (data.countries.find((c) => c.name === country)?.tours ?? [])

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

        <div id="when-panel" role="tabpanel" aria-labelledby={`tab-${MONTHS[month]}`}>
          {tours.length === 0 ? (
            <p className="empty">No Tour Found!</p>
          ) : (
            <Rail label={`Tours for ${MONTHS[month]}${country ? `, ${country}` : ''}`} key={`${month}-${country}`}>
              {tours.map((t) => (
                <li className="wcard" key={t.slug}>
                  <a href={site(`/tours/${t.slug}`)}>
                    <img src={t.image} alt="" loading="lazy" decoding="async" {...dims(t.image)} />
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
