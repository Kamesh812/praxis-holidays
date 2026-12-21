/**
 * Wheel/trackpad speed governor for the pinned Featured tours range (desktop and tablet only; it is
 * started inside the same gsap.matchMedia context as the pin, so phones and reduced-motion visitors
 * never get it).
 *
 * The page scroll position stays the single source of truth: the ScrollTrigger timeline maps it to
 * the cards. This module only limits how fast wheel input may move the page inside that range, so a
 * hard flick cannot carry the page across every card in a few frames.
 *
 * - Outside the range: wheel events are untouched (native scrolling).
 * - A step that enters, lies inside, or jumps across the range is taken over (default prevented); its
 *   distance moves a target, clamped to the range and to ~60% of a screen ahead (no runaway backlog),
 *   and the page glides to it smoothly at no more than ~2200 px/s.
 * - At the first/last card, the rest of the same gesture is absorbed so a flick does not throw the
 *   page onward; a new gesture (after a short pause) or ~0.6s of continued pushing releases control
 *   and normal scrolling continues. No hold, no trap.
 * - Any other scrolling (scrollbar, keyboard, links, the arrow buttons) cancels the takeover.
 * - Never handled: Ctrl/⌘ + wheel (zoom), keyboard, touch.
 */

type Range = () => { start: number; end: number } | null

const MAX_SPEED = 2.2 // px of page scroll (= horizontal card travel) per ms
const EASE_MS = 100 // smoothing time constant
const NEW_GESTURE_MS = 220 // a pause this long between wheel events starts a new gesture
const EDGE_RELEASE_MS = 600 // continuous pushing at an end releases control after this long
const NATIVE_TTL_MS = 300 // how long a predicted native destination stays valid

export function startWheelGovernor(range: Range): () => void {
  let captured = false
  let target = 0
  let pos = 0
  let lastSet = -1
  let raf = 0
  let lastFrame = 0
  let lastWheel = 0
  let edgeSince = 0
  // Where wheel events that were left to the browser will take the page. The browser applies them
  // asynchronously, so during a fast burst window.scrollY lags several events behind; deciding from
  // it alone would let a burst run straight past the section.
  let ahead: number | null = null
  let aheadAt = 0

  const release = () => {
    captured = false
    edgeSince = 0
    cancelAnimationFrame(raf)
    raf = 0
    lastSet = -1
  }

  const tick = (now: number) => {
    raf = 0
    // Another scroll source moved the page (scrollbar, keyboard, link, arrow button): hand back.
    if (lastSet >= 0 && Math.abs(window.scrollY - lastSet) > 2) {
      release()
      return
    }
    const dt = lastFrame ? Math.min(64, now - lastFrame) : 16.7
    lastFrame = now
    const gap = target - pos
    if (Math.abs(gap) < 0.75) {
      pos = target
    } else {
      const cap = MAX_SPEED * dt
      let v = gap * (1 - Math.exp(-dt / EASE_MS))
      if (Math.abs(v) < 1) v = Math.sign(gap) * Math.min(1, Math.abs(gap)) // finish whole pixels
      pos += Math.max(-cap, Math.min(cap, v))
    }
    window.scrollTo({ top: pos, behavior: 'instant' })
    lastSet = window.scrollY
    if (pos !== target) raf = requestAnimationFrame(tick)
    else lastFrame = 0
  }

  const onWheel = (e: WheelEvent) => {
    if (e.ctrlKey || e.metaKey || e.defaultPrevented) return
    const r = range()
    if (!r) return
    const unit = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? window.innerHeight : 1
    const d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * unit
    if (!d) return
    const now = performance.now()
    const pause = now - lastWheel
    lastWheel = now
    const { start, end } = r

    if (!captured) {
      // Furthest point the page is already heading to in this direction (native steps lag).
      const y = window.scrollY
      if (ahead !== null && now - aheadAt > NATIVE_TTL_MS) ahead = null
      const from = ahead === null ? y : d > 0 ? Math.max(y, ahead) : Math.min(y, ahead)
      const lands = from + d
      const touches = d > 0 ? from < end - 0.5 && lands > start : from > start + 0.5 && lands < end
      if (!touches) {
        ahead = lands
        aheadAt = now
        return // normal page scrolling
      }
      // Take over from where the page actually is; steps still in flight are absorbed by the glide.
      captured = true
      ahead = null
      pos = y
      target = Math.min(Math.max(from, Math.min(start, y)), Math.max(end, y))
      lastSet = y
      edgeSince = 0
    } else {
      const atEnd = d > 0 && target >= end - 0.5
      const atStart = d < 0 && target <= start + 0.5
      if (atEnd || atStart) {
        const arrived = Math.abs(pos - (atEnd ? end : start)) < 1
        if (arrived) {
          if (!edgeSince) edgeSince = now
          if (pause > NEW_GESTURE_MS || now - edgeSince > EDGE_RELEASE_MS) {
            release() // a new gesture, or sustained pushing: normal scrolling continues
            ahead = window.scrollY + d
            aheadAt = now
            return
          }
        }
        e.preventDefault() // absorb the rest of this gesture at the end
        return
      }
      edgeSince = 0
    }

    e.preventDefault()
    const lead = window.innerHeight * 0.6
    let next = target + d
    next = Math.max(pos - lead, Math.min(pos + lead, next)) // no runaway backlog
    next = Math.max(Math.min(start, pos), Math.min(Math.max(end, pos), next)) // stay inside the range
    target = next
    if (!raf) raf = requestAnimationFrame(tick)
  }

  window.addEventListener('wheel', onWheel, { passive: false })
  return () => {
    window.removeEventListener('wheel', onWheel)
    release()
  }
}
