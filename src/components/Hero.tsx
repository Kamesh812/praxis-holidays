import { useEffect, useRef, useState } from 'react'
import { CTA, HERO_SLIDES, TOURS_CTA, site } from '../data/content'
import { dims } from '../data/images'
import { useMedia } from '../hooks/useMedia'
import { revealCopy, startPointerDepth } from '../motion/heroMotion'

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
  const sectionRef = useRef<HTMLElement>(null)
  const firstReveal = useRef(true)

  // Slides advance when the active slide's progress line finishes (7s, see .hero-progress in
  // index.css). Hover and the Pause button freeze the line, so the slide resumes where it stopped.
  // Reduced motion: the line does not animate, so slides only change from the controls.
  const next = () => setI((n) => (n + 1) % HERO_SLIDES.length)

  // Headline line-by-line entrance on load, and again on every slide change.
  useEffect(() => {
    const copy = sectionRef.current?.querySelectorAll<HTMLElement>('.hero-copy')[i]
    const intro = firstReveal.current
    firstReveal.current = false
    if (!copy) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // The CSS safety net reveals the text after 2.6s if this script is late; don't replay it then.
    if (reduced || (intro && !document.documentElement.classList.contains('hero-intro'))) {
      document.documentElement.classList.remove('hero-intro')
      return
    }
    if (intro && performance.now() > 2400) {
      document.documentElement.classList.remove('hero-intro')
      return
    }
    void revealCopy(copy, intro)
  }, [i])

  // Subtle depth on desktop with a mouse.
  useEffect(() => {
    const el = sectionRef.current
    if (!el || reduce) return
    const mq = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)')
    let stop: (() => void) | undefined
    const sync = () => {
      stop?.()
      stop = mq.matches ? startPointerDepth(el) : undefined
    }
    sync()
    mq.addEventListener('change', sync)
    return () => {
      mq.removeEventListener('change', sync)
      stop?.()
    }
  }, [reduce])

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
      ref={sectionRef}
      className={['hero', showVideo && 'has-video', (paused || hover) && 'is-held', paused && 'is-paused'].filter(Boolean).join(' ')}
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
                >
                  <span className="hero-progress" aria-hidden="true" onAnimationEnd={n === i ? next : undefined} />
                </button>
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
