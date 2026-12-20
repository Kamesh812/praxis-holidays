import { ARTICLES as A, site } from '../data/content'
import { dims } from '../data/images'

export function Articles() {
  const [first, ...rest] = A.items
  return (
    <section className="section arts" id="articles" aria-labelledby="art-h">
      <div className="wrap">
        <div className="sec-head" data-reveal>
          <h2 id="art-h" className="display">
            {A.heading}
          </h2>
          <a className="btn btn-line" href={site(A.cta.href)}>
            {A.cta.label}
          </a>
        </div>
        <div className="arts-grid">
          <article className="art art-lead" data-reveal>
            <a className="art-img" href={site(first.href)} tabIndex={-1} aria-hidden="true">
              <img src={first.image} alt="" loading="lazy" decoding="async" {...dims(first.image)} />
            </a>
            <p className="kicker">{first.category}</p>
            <h3>
              <a href={site(first.href)}>{first.title}</a>
            </h3>
            <p className="art-ex">{first.excerpt}</p>
            <p className="art-by">{first.byline}</p>
            <a className="more" href={site(first.href)}>
              {A.readMore} →
            </a>
          </article>
          <div className="arts-side">
            {rest.map((a) => (
              <article className="art art-row" key={a.href} data-reveal>
                <a className="art-img" href={site(a.href)} tabIndex={-1} aria-hidden="true">
                  <img src={a.image} alt="" loading="lazy" decoding="async" {...dims(a.image)} />
                </a>
                <div>
                  <p className="kicker">{a.category}</p>
                  <h3>
                    <a href={site(a.href)}>{a.title}</a>
                  </h3>
                  <p className="art-ex">{a.excerpt}</p>
                  <p className="art-by">{a.byline}</p>
                  <a className="more" href={site(a.href)}>
                    {A.readMore} →
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
