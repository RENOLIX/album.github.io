import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { PHONES, normalizePhone } from '../data/shop.js'
import { saveMessage } from '../store/records.js'
import { Check } from '../components/Icons.jsx'
import { CONTACT_PAGE, useSeo } from '../lib/seo.js'

const SUBJECTS = ['Question sur un album', 'Suivi de commande', 'Commande en quantité', 'Autre']
const EMPTY = { name: '', contact: '', subject: SUBJECTS[0], message: '' }
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())

function validate(f) {
  const e = {}
  if (f.name.trim().length < 2) e.name = 'Indiquez votre nom.'
  if (!normalizePhone(f.contact) && !isEmail(f.contact)) e.contact = 'Un numéro (05, 06, 07…) ou une adresse e-mail valide.'
  if (f.message.trim().length < 10) e.message = 'Votre message est un peu court (10 caractères minimum).'
  return e
}

export default function Contact() {
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(null)
  const formRef = useRef(null)

  useSeo(CONTACT_PAGE)

  const set = (k) => (e) => {
    const v = e.target.value
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }))
  }

  const submit = async (e) => {
    e.preventDefault()
    const er = validate(form)
    setErrors(er)
    const first = Object.keys(er)[0]
    if (first) {
      formRef.current?.querySelector(`#ct-${first}`)?.focus()
      return
    }
    const saved = await saveMessage({
      name: form.name.trim(),
      contact: normalizePhone(form.contact) || form.contact.trim(),
      subject: form.subject,
      message: form.message.trim(),
    })
    setSent(saved)
    setForm(EMPTY)
  }

  return (
    <main id="contenu" className="page form-page">
      <div className="contact">
        <div className="contact-intro">
          <h1 className="display">Contact</h1>
          <p className="section-lede">
            Une question sur un album, une commande en quantité pour un mariage ou une école ? Écrivez-nous, nous
            vous répondons par téléphone ou par e-mail.
          </p>
          <div className="contact-phones">
            <p className="contact-phones-label">Appelez-nous</p>
            <ul>
              {PHONES.map((p) => (
                <li key={p.tel}>
                  <a href={`tel:${p.tel}`}>{p.label}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {sent ? (
          <div className="done-card glass" role="status">
            <span className="done-mark" aria-hidden="true">
              <Check width={22} height={22} />
            </span>
            <h2 className="display display--sm">Message envoyé.</h2>
            <p className="section-lede">Merci {sent.name}. Nous revenons vers vous au {sent.contact}.</p>
            <div className="done-actions">
              <button className="btn" onClick={() => setSent(null)}>
                Écrire un autre message
              </button>
              <Link className="btn btn-primary" to="/" state={{ scrollTo: 'albums' }}>
                Voir les albums
              </Link>
            </div>
          </div>
        ) : (
          <form className="contact-form glass" onSubmit={submit} noValidate ref={formRef} aria-label="Formulaire de contact">
            <div className="form-row">
              <div className={`form-field${errors.name ? ' has-error' : ''}`}>
                <label htmlFor="ct-name" className="form-label">
                  Nom
                </label>
                <input
                  id="ct-name"
                  className="input"
                  autoComplete="name"
                  value={form.name}
                  onChange={set('name')}
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? 'ct-name-error' : undefined}
                />
                {errors.name && (
                  <p className="form-error" id="ct-name-error">
                    {errors.name}
                  </p>
                )}
              </div>
              <div className={`form-field${errors.contact ? ' has-error' : ''}`}>
                <label htmlFor="ct-contact" className="form-label">
                  Téléphone ou e-mail
                </label>
                <input
                  id="ct-contact"
                  className="input"
                  autoComplete="email"
                  value={form.contact}
                  onChange={set('contact')}
                  aria-invalid={!!errors.contact}
                  aria-describedby={errors.contact ? 'ct-contact-error' : undefined}
                />
                {errors.contact && (
                  <p className="form-error" id="ct-contact-error">
                    {errors.contact}
                  </p>
                )}
              </div>
            </div>

            <div className="form-field">
              <span className="form-label" id="ct-subject-label">
                Sujet
              </span>
              <div className="chips" role="radiogroup" aria-labelledby="ct-subject-label">
                {SUBJECTS.map((s) => (
                  <label key={s} className={`chip${form.subject === s ? ' is-checked' : ''}`}>
                    <input type="radio" name="subject" value={s} checked={form.subject === s} onChange={set('subject')} />
                    {s}
                  </label>
                ))}
              </div>
            </div>

            <div className={`form-field${errors.message ? ' has-error' : ''}`}>
              <label htmlFor="ct-message" className="form-label">
                Message
              </label>
              <textarea
                id="ct-message"
                className="input input--area"
                rows={6}
                value={form.message}
                onChange={set('message')}
                aria-invalid={!!errors.message}
                aria-describedby={errors.message ? 'ct-message-error' : undefined}
              />
              {errors.message && (
                <p className="form-error" id="ct-message-error">
                  {errors.message}
                </p>
              )}
            </div>

            <button className="btn btn-primary btn-tall" type="submit">
              Envoyer le message
            </button>
          </form>
        )}
      </div>
    </main>
  )
}
