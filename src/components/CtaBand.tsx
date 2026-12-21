import { CTA, HERO_SLIDES } from '../data/content'
import { dims } from '../data/images'

export function CtaBand() {
  return (
    <section className="cta" aria-labelledby="cta-h">
      <img src={HERO_SLIDES[2].image} alt="" loading="lazy" decoding="async" {...dims(HERO_SLIDES[2].image)} />
      <div className="cta-shade" />
      <div className="wrap cta-inner" data-reveal>
        <h2 id="cta-h" className="display">
          {CTA.heading}
        </h2>
        <p>{CTA.text}</p>
      </div>
    </section>
  )
}
