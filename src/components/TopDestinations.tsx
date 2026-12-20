import { TOP_DESTINATIONS as T, site } from '../data/content'
import { dims } from '../data/images'

export function TopDestinations() {
  return (
    <section className="section dests" id="destinations" aria-labelledby="dest-h">
      <div className="wrap">
        <div className="sec-head" data-reveal>
          <h2 id="dest-h" className="display">
            {T.heading}
          </h2>
          <a className="btn btn-line" href={site(T.cta.href)}>
            {T.cta.label}
          </a>
        </div>
        <ul className="dest-grid">
          {T.items.map((d, n) => (
            <li key={d.name} className={`dest dest-${n + 1}`} data-reveal>
              <a href={site(d.href)}>
                <img src={d.image} alt="" loading="lazy" decoding="async" {...dims(d.image)} />
                <h3>{d.name}</h3>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
