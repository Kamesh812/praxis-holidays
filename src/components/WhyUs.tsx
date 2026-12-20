import { WHY, site } from '../data/content'
import { dims } from '../data/images'

export function WhyUs() {
  return (
    <section className="section why" id="why" aria-labelledby="why-h">
      <div className="wrap why-grid">
        <div className="why-lead" data-reveal>
          <h2 id="why-h" className="display">
            {WHY.heading}
          </h2>
          <p className="lede">{WHY.intro}</p>
          <div className="why-img">
            <img src={WHY.image} alt={WHY.imageAlt} loading="lazy" decoding="async" {...dims(WHY.image)} />
          </div>
          <a className="btn btn-dark" href={site(WHY.cta.href)}>
            {WHY.cta.label}
          </a>
        </div>
        <ol className="why-list">
          {WHY.pillars.map((p, n) => (
            <li key={p.title} data-reveal>
              <span className="num" aria-hidden="true">
                {String(n + 1).padStart(2, '0')}
              </span>
              <div>
                <h3>{p.href ? <a href={site(p.href)}>{p.title}</a> : p.title}</h3>
                <p>{p.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
