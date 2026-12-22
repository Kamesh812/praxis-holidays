import { useState } from 'react'
import { REVIEWS as R } from '../data/content'
import { Rail } from './Rail'

function Review({ name, text, rating }: { name: string; text: string; rating: number }) {
  const [open, setOpen] = useState(false)
  const long = text.length > 260
  return (
    <li className="rcard">
      <span className="stars" role="img" aria-label={`${rating} out of 5 stars`}>
        {'★'.repeat(rating)}
        <span className="stars-off">{'★'.repeat(5 - rating)}</span>
      </span>
      <blockquote className={long && !open ? 'is-clamped' : ''}>{text}</blockquote>
      {long && (
        <button type="button" className="more" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          {open ? 'Show less' : 'Read more'}
        </button>
      )}
      <p className="rname">{name}</p>
    </li>
  )
}

export function Reviews() {
  return (
    <section className="section revs" aria-labelledby="rev-h">
      <div className="wrap">
        <div className="sec-head" data-reveal>
          <h2 id="rev-h" className="display">
            {R.heading}
          </h2>
          <p className="verified">{R.verified}</p>
        </div>
      </div>
      <div className="wrap wrap-bleed" data-reveal>
        <Rail label="Client reviews" controlsTop>
          {R.items.map((r) => (
            <Review key={r.name} {...r} />
          ))}
        </Rail>
      </div>
    </section>
  )
}
