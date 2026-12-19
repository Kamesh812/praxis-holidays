import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ENQUIRY, SITE } from '../data/content'

/*
 * Mirrors the live Contact Form 7 form (id 842, CF7 6.1.6) on praxisholidays.com:
 * same field names, required rules, max lengths, validation messages, destination list,
 * reCAPTCHA v2 site key and anti-spam fields. Submissions go to the same CF7 REST endpoint.
 * Delivery only works where Google accepts this reCAPTCHA key (the praxisholidays.com domain)
 * and the WordPress REST API answers cross-origin requests; see README "Enquiry form".
 */
const CF7 = {
  endpoint: 'https://praxisholidays.com/wp-json/contact-form-7/v1/contact-forms/842/feedback',
  hidden: {
    _wpcf7: '842',
    _wpcf7_version: '6.1.6',
    _wpcf7_locale: 'en_US',
    _wpcf7_unit_tag: 'wpcf7-f842-o1',
    _wpcf7_container_post: '0',
    _wpcf7_posted_data_hash: '',
  },
  recaptchaSiteKey: '6LezsrMUAAAAAKhxKCpV8RrmzCXo37Fzk3oJDCP7',
  // WP Armour honeypot field the live form injects with JavaScript (name and value as served on 19 Dec 2026).
  wpArmour: { name: 'qyzwkv3485', value: '676446' },
  maxLength: { 'your-name': 400, 'sur-name': 400, 'your-email': 400, 'your-subject': 400, 'your-message': 2000 } as Record<string, number>,
  required: ['your-name', 'sur-name', 'your-email', 'your-subject', 'select-destinations'],
  tracking: ['utm_campaign', 'utm_source', 'utm_medium', 'utm_term', 'utm_content', 'gclid'],
}

const CODES = Array.from(new Set(ENQUIRY.countryCodes.split(',')))
const L = ENQUIRY.labels
const E = ENQUIRY.errors

type Grecaptcha = {
  render: (el: HTMLElement, opts: { sitekey: string }) => number
  getResponse: (id?: number) => string
  reset: (id?: number) => void
}
declare global {
  interface Window {
    grecaptcha?: Grecaptcha & { ready?: (cb: () => void) => void }
    __praxisRecaptchaLoaded?: () => void
  }
}

let recaptchaPromise: Promise<void> | null = null
function loadRecaptcha(): Promise<void> {
  if (recaptchaPromise) return recaptchaPromise
  recaptchaPromise = new Promise((resolve, reject) => {
    window.__praxisRecaptchaLoaded = () => resolve()
    const s = document.createElement('script')
    s.src = 'https://www.google.com/recaptcha/api.js?onload=__praxisRecaptchaLoaded&render=explicit'
    s.async = true
    s.onerror = () => {
      recaptchaPromise = null
      reject(new Error('recaptcha'))
    }
    document.head.appendChild(s)
  })
  return recaptchaPromise
}

type Errors = Record<string, string>
type State = 'idle' | 'sending' | 'sent' | 'failed'

function validate(data: FormData): Errors {
  const errs: Errors = {}
  for (const f of CF7.required) if (!String(data.get(f) ?? '').trim()) errs[f] = E.required
  const email = String(data.get('your-email') ?? '').trim()
  if (email && !errs['your-email'] && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs['your-email'] = E.email
  for (const [f, max] of Object.entries(CF7.maxLength)) if (String(data.get(f) ?? '').length > max) errs[f] = E.tooLong
  if (!errs['select-destinations'] && !ENQUIRY.destinations.includes(String(data.get('select-destinations')))) errs['select-destinations'] = E.required
  return errs
}

export function EnquiryModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const captchaEl = useRef<HTMLDivElement>(null)
  const widget = useRef<number | null>(null)
  const [state, setState] = useState<State>('idle')
  const [errors, setErrors] = useState<Errors>({})
  const [serverMsg, setServerMsg] = useState('')
  const [captchaMsg, setCaptchaMsg] = useState('')
  const uid = useId()

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  // Load and render reCAPTCHA only when the form is first opened.
  useEffect(() => {
    if (!open || widget.current !== null) return
    let live = true
    loadRecaptcha()
      .then(() => {
        if (live && captchaEl.current && window.grecaptcha && widget.current === null) {
          widget.current = window.grecaptcha.render(captchaEl.current, { sitekey: CF7.recaptchaSiteKey })
        }
      })
      .catch(() => setCaptchaMsg('The reCAPTCHA check could not be loaded.'))
    return () => {
      live = false
    }
  }, [open])

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    setServerMsg('')
    const errs = validate(data)
    setErrors(errs)
    const firstBad = Object.keys(errs)[0]
    if (firstBad) {
      ;(form.elements.namedItem(firstBad) as HTMLElement | null)?.focus()
      return
    }
    const token = widget.current !== null && window.grecaptcha ? window.grecaptcha.getResponse(widget.current) : ''
    if (!token) {
      setCaptchaMsg('Please complete the reCAPTCHA check.')
      return
    }
    setCaptchaMsg('')

    const body = new FormData()
    for (const [k, v] of Object.entries(CF7.hidden)) body.append(k, v)
    body.append('_wpcf7_recaptcha_response', token)
    data.forEach((v, k) => body.append(k, v))
    body.append('g-recaptcha-response', token)
    const qs = new URLSearchParams(window.location.search)
    for (const k of CF7.tracking) body.append(k, qs.get(k) ?? '')
    body.append(CF7.wpArmour.name, CF7.wpArmour.value)

    setState('sending')
    try {
      const res = await fetch(CF7.endpoint, { method: 'POST', body })
      const json = (await res.json()) as { status?: string; message?: string; invalid_fields?: { field: string; message: string }[] }
      if (json.status === 'mail_sent') {
        setState('sent')
        form.reset()
        return
      }
      if (json.invalid_fields?.length) setErrors(Object.fromEntries(json.invalid_fields.map((f) => [f.field, f.message])))
      setServerMsg(json.message ?? '')
      setState('failed')
    } catch {
      setServerMsg('')
      setState('failed')
    }
    if (widget.current !== null) window.grecaptcha?.reset(widget.current)
  }

  const close = () => {
    setState('idle')
    setErrors({})
    setServerMsg('')
    onClose()
  }

  const err = (name: string) =>
    errors[name] ? (
      <span className="f-err" id={`${uid}-${name}-err`}>
        {errors[name]}
      </span>
    ) : null
  const a11y = (name: string) => ({
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${uid}-${name}-err` : undefined,
  })

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby="enq-title"
      onClose={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="modal-card">
        <button type="button" className="modal-x" onClick={close} aria-label="Close">
          ×
        </button>
        <h2 id="enq-title" className="display">
          {ENQUIRY.title}
        </h2>

        {state === 'sent' ? (
          <p className="ok" role="status">
            {ENQUIRY.success}
          </p>
        ) : (
          <form onSubmit={submit} noValidate>
            <div className="f-row">
              <label>
                <span>
                  {L.name}
                  <b aria-hidden="true">*</b>
                </span>
                <input name="your-name" maxLength={400} required autoComplete="given-name" {...a11y('your-name')} />
                {err('your-name')}
              </label>
              <label>
                <span>
                  {L.surname}
                  <b aria-hidden="true">*</b>
                </span>
                <input name="sur-name" maxLength={400} required autoComplete="family-name" {...a11y('sur-name')} />
                {err('sur-name')}
              </label>
            </div>
            <label>
              <span>
                {L.email}
                <b aria-hidden="true">*</b>
              </span>
              <input type="email" name="your-email" maxLength={400} required autoComplete="email" {...a11y('your-email')} />
              {err('your-email')}
            </label>
            <fieldset className="f-phone">
              <legend>
                {L.mobile}
                <b aria-hidden="true">*</b>
              </legend>
              <select name="country_codes" defaultValue={ENQUIRY.defaultCode} aria-label="Country code" autoComplete="tel-country-code">
                {CODES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <input type="tel" name="your-subject" maxLength={400} required autoComplete="tel-national" inputMode="tel" aria-label={L.mobile} {...a11y('your-subject')} />
              {err('your-subject')}
            </fieldset>
            <label>
              <span>
                {L.destination}
                <b aria-hidden="true">*</b>
              </span>
              <select name="select-destinations" required defaultValue={ENQUIRY.destinations[0]} {...a11y('select-destinations')}>
                {ENQUIRY.destinations.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
              {err('select-destinations')}
            </label>
            <label>
              <span>{L.message}</span>
              <textarea name="your-message" rows={3} maxLength={2000} {...a11y('your-message')} />
              {err('your-message')}
            </label>

            {/* Honeypot copied from the live form: must stay empty. */}
            <div className="hp" aria-hidden="true">
              <label>
                Alternative:
                <input type="text" name="alt_s" tabIndex={-1} autoComplete="off" />
              </label>
            </div>

            <div className="captcha" ref={captchaEl} />
            {captchaMsg && (
              <p className="f-err" role="alert">
                {captchaMsg}
              </p>
            )}

            {state === 'failed' && (
              <p className="note" role="alert">
                {serverMsg || 'Your enquiry could not be sent from this page.'} You can also email{' '}
                <a href={`mailto:${SITE.email}`}>{SITE.email}</a> or call <a href={SITE.phones[0].href}>{SITE.phones[0].label}</a>.
              </p>
            )}
            <button type="submit" className="btn btn-dark" disabled={state === 'sending'}>
              {state === 'sending' ? 'Sending…' : L.submit}
            </button>
          </form>
        )}
      </div>
    </dialog>
  )
}
