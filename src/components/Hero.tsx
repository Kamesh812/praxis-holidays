import { useEffect, useRef, useState } from 'react'
import { CTA, HERO_SLIDES, TOURS_CTA, site } from '../data/content'
import { dims } from '../data/images'
import { useMedia } from '../hooks/useMedia'

// Licensed background clip: "Drone Shot of a Beautiful Beach" by Taryn Elliott (Pexels licence).
// See public/video/LICENCE.txt. The first slide's photo is the poster and the fallback.
const VIDEO = { webm: '/video/hero.webm', mp4: '/video/hero.mp4' }

export function Hero({ onEnquire }: { onEnquire: () => void }) {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hover, setHover] = useState(false)
  const [videoFailed, setVideoFailed] = useState(false)
  const reduce = useMedia('(prefers-reduced-motion: reduce)')
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (paused || hover || reduce) return
    const t = window.setInterval(() => setI((n) => (n + 1) % HERO_SLIDES.length), 7000)
    return () => window.clearInterval(t)
  }, [paused, hover, reduce])

  // Pause/play the background clip with the carousel control and reduced-motion preference.
  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    if (paused || reduce) v.pause()
    else v.play().catch(() => undefined)
  }, [paused, reduce])

  const showVideo = !reduce && !videoFailed

  return (
    <section
      className={`hero ${showVideo ? 'has-video' : ''}`}
      aria-roledescription="carousel"
      aria-label="Featured journeys"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div className="hero-media" aria-hidden="true">
        {HERO_SLIDES.map((sl, n) => (
          <img
            key={sl.image}
            className={n === i ? 'is-on' : ''}
            src={sl.image}
            alt=""
            {...dims(sl.image)}
            fetchPriority={n === 0 ? 'high' : 'low'}
            loading={n === 0 ? 'eager' : 'lazy'}
            decoding="async"
          />
        ))}
        {showVideo && (
          <video
            ref={videoRef}
            className="hero-video"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster={HERO_SLIDES[0].image}
            onError={() => setVideoFailed(true)}
          >
            <source src={VIDEO.webm} type="video/webm" />
            <source src={VIDEO.mp4} type="video/mp4" onError={() => setVideoFailed(true)} />
          </video>
        )}
        <span className="hero-shade" />
      </div>

      <div className="wrap hero-inner">
        <div className="hero-copies" aria-live={paused || hover ? 'polite' : 'off'}>
          {HERO_SLIDES.map((sl, n) => (
            <div key={sl.image} className={`hero-copy ${n === i ? 'is-on' : ''}`} aria-hidden={n !== i} inert={n !== i}>
              <p className="hero-title">{sl.title}</p>
              <p className="hero-text">{sl.text}</p>
              <div className="hero-actions">
                <button type="button" className="btn btn-light" onClick={onEnquire}>
                  {CTA.button}
                </button>
                <a className="btn btn-ghost" href={site(TOURS_CTA.href)}>
                  {TOURS_CTA.label}
                </a>
              </div>
            </div>
          ))}
        </div>

        <div className="hero-ctl">
          <ol className="hero-dots" aria-label="Choose slide">
            {HERO_SLIDES.map((sl, n) => (
              <li key={sl.image}>
                <button
                  type="button"
                  className={n === i ? 'is-on' : ''}
                  aria-label={`Slide ${n + 1} of ${HERO_SLIDES.length}`}
                  aria-current={n === i}
                  onClick={() => setI(n)}
                />
              </li>
            ))}
          </ol>
          <button type="button" className="hero-pause" onClick={() => setPaused((p) => !p)} aria-pressed={paused}>
            {paused ? 'Play' : 'Pause'}
          </button>
        </div>
      </div>
    </section>
  )
}
