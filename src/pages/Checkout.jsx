import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../store/cart.jsx'
import { cartonInfo, cartons, MAX_CARTONS } from '../data/albums.js'
import { useCatalog } from '../store/catalog.jsx'
import AlbumImage from '../components/AlbumImage.jsx'
import { DELIVERY, WILAYAS, formatPhone, normalizePhone } from '../data/shop.js'
import { saveOrder } from '../store/records.js'
import { Check, Minus, Plus } from '../components/Icons.jsx'
import { useSeo } from '../lib/seo.js'

const EMPTY = { name: '', phone: '', wilaya: '', commune: '', address: '', delivery: 'domicile', note: '' }

function validate(f) {
  const e = {}
  if (f.name.trim().length < 3) e.name = 'Indiquez votre nom et prénom.'
  if (!normalizePhone(f.phone)) e.phone = 'Numéro à 10 chiffres commençant par 05, 06 ou 07.'
  if (!f.wilaya) e.wilaya = 'Choisissez votre wilaya.'
  if (f.commune.trim().length < 2) e.commune = 'Indiquez votre commune.'
  if (f.delivery === 'domicile' && f.address.trim().length < 5) e.address = 'Indiquez votre adresse (rue, quartier, n°).'
  return e
}

function Field({ id, label, error, optional, children }) {
  return (
    <div className={`form-field${error ? ' has-error' : ''}`}>
      <label htmlFor={id} className="form-label">
        {label} {optional && <span className="optional">facultatif</span>}
      </label>
      {children}
      {error && (
        <p className="form-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  )
}

export default function Checkout() {
  const { lines, count, setQty, remove, clear } = useCart()
  const { getAlbum, fee } = useCatalog()
  const [sendError, setSendError] = useState('')
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)
  const [order, setOrder] = useState(null)
  const formRef = useRef(null)

  useSeo({ title: order ? 'Commande confirmée — Sublimax' : 'Commande — Sublimax', path: '/commande', noindex: true })

  const wilayaCode = WILAYAS.find((w) => w.name === form.wilaya)?.code ?? ''
  // Modes proposés selon la wilaya (réglés dans l'admin). Aucun montant n'est affiché : le prix est donné par téléphone.
  const options = DELIVERY.map((d) => ({ ...d, fee: wilayaCode ? fee(d.id, wilayaCode) : fee(d.id, '') }))
  const available = options.filter((d) => d.fee !== null)
  const delivery = available.find((d) => d.id === form.delivery) ?? available[0] ?? { ...DELIVERY[0], fee: 0 }
  useEffect(() => {
    if (delivery.id !== form.delivery) setForm((f) => ({ ...f, delivery: delivery.id }))
  }, [delivery.id, form.delivery])
  const items = useMemo(
    () =>
      lines.map((l) => {
        const a = getAlbum(l.albumId)
        return { line: l, album: a }
      }),
    [lines, getAlbum],
  )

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
      formRef.current?.querySelector(`#co-${first}`)?.focus()
      return
    }
    const out = items.find(({ album }) => album.soldOut)
    if (out) {
      setSendError(`${out.album.name} est épuisé pour le moment : retirez-le du panier pour continuer.`)
      return
    }
    setSending(true)
    setSendError('')
    let saved
    try {
      saved = await saveOrder({
      customer: {
        name: form.name.trim(),
        phone: normalizePhone(form.phone),
        wilaya: form.wilaya,
        wilayaCode,
        commune: form.commune.trim(),
        address: form.delivery === 'domicile' ? form.address.trim() : '',
        note: form.note.trim(),
      },
      delivery: { id: delivery.id, label: delivery.label },
      items: items.map(({ album, line }) => ({ id: album.id, name: album.name, qty: line.qty, perCarton: album.perCarton ?? null, image: album.image.pathSm })),
      // Le prix est fixé au téléphone : la commande part sans montant.
      subtotal: 0,
      shipping: 0,
      total: 0,
      })
    } catch {
      setSending(false)
      setSendError("La commande n'est pas partie : vérifiez votre connexion internet, puis réessayez.")
      return
    }
    clear()
    setOrder(saved)
    setSending(false)
    window.scrollTo(0, 0)
  }

  if (order) {
    return (
      <main id="contenu" className="page form-page">
        <div className="done-card glass">
          <span className="done-mark" aria-hidden="true">
            <Check width={22} height={22} />
          </span>
          <h1 className="display display--sm">Merci, votre commande est enregistrée.</h1>
          <p className="section-lede">
            Nous vous appelons au <strong>{formatPhone(order.customer.phone)}</strong> pour vous donner le prix
            et confirmer avant l'envoi. Vous payez à la réception.
          </p>
          <dl className="done-facts">
            <div>
              <dt>Référence</dt>
              <dd>{order.id}</dd>
            </div>
            <div>
              <dt>Livraison</dt>
              <dd>
                {order.delivery.label}, {order.customer.commune} ({order.customer.wilaya})
              </dd>
            </div>
            <div>
              <dt>Commande</dt>
              <dd>{cartons(order.items.reduce((n, it) => n + it.qty, 0))}</dd>
            </div>
          </dl>
          <Link className="btn btn-primary" to="/" state={{ scrollTo: 'albums' }}>
            Retour aux albums
          </Link>
        </div>
      </main>
    )
  }

  if (!items.length) {
    return (
      <main id="contenu" className="page form-page">
        <div className="done-card glass">
          <h1 className="display display--sm">Votre panier est vide.</h1>
          <p className="section-lede">Ajoutez un album depuis la galerie pour passer commande.</p>
          <Link className="btn btn-primary" to="/" state={{ scrollTo: 'albums' }}>
            Voir les albums
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main id="contenu" className="page form-page">
      <div className="checkout">
        <form className="checkout-form" onSubmit={submit} noValidate ref={formRef} aria-labelledby="co-title">
          <h1 id="co-title" className="display display--sm">
            Commande
          </h1>
          <p className="section-lede">Paiement à la livraison. Nous vous appelons pour confirmer avant l'envoi.</p>

          <fieldset className="form-block">
            <legend>Vos coordonnées</legend>
            <Field id="co-name" label="Nom et prénom" error={errors.name}>
              <input
                id="co-name"
                className="input"
                autoComplete="name"
                value={form.name}
                onChange={set('name')}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? 'co-name-error' : undefined}
              />
            </Field>
            <Field id="co-phone" label="Téléphone" error={errors.phone}>
              <input
                id="co-phone"
                className="input"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="06 12 34 56 78"
                value={form.phone}
                onChange={set('phone')}
                aria-invalid={!!errors.phone}
                aria-describedby={errors.phone ? 'co-phone-error' : undefined}
              />
            </Field>
          </fieldset>

          <fieldset className="form-block">
            <legend>Livraison</legend>
            <div className="delivery-options" role="radiogroup" aria-label="Mode de livraison">
              {available.map((d) => (
                <label key={d.id} className={`delivery-option${form.delivery === d.id ? ' is-checked' : ''}`}>
                  <input
                    type="radio"
                    name="delivery"
                    value={d.id}
                    checked={form.delivery === d.id}
                    onChange={set('delivery')}
                  />
                  <span className="delivery-text">
                    <span className="delivery-label">{d.label}</span>
                    <span className="delivery-hint">{d.hint}</span>
                  </span>
                </label>
              ))}
            </div>

            <div className="form-row">
              <Field id="co-wilaya" label="Wilaya" error={errors.wilaya}>
                <select
                  id="co-wilaya"
                  className="input"
                  value={form.wilaya}
                  onChange={set('wilaya')}
                  aria-invalid={!!errors.wilaya}
                  aria-describedby={errors.wilaya ? 'co-wilaya-error' : undefined}
                >
                  <option value="">Choisir…</option>
                  {WILAYAS.map((w) => (
                    <option key={w.code} value={w.name}>
                      {w.code} · {w.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field id="co-commune" label="Commune" error={errors.commune}>
                <input
                  id="co-commune"
                  className="input"
                  autoComplete="address-level2"
                  value={form.commune}
                  onChange={set('commune')}
                  aria-invalid={!!errors.commune}
                  aria-describedby={errors.commune ? 'co-commune-error' : undefined}
                />
              </Field>
            </div>

            {form.delivery === 'domicile' && (
              <Field id="co-address" label="Adresse" error={errors.address}>
                <input
                  id="co-address"
                  className="input"
                  autoComplete="street-address"
                  placeholder="Rue, quartier, n° de bâtiment"
                  value={form.address}
                  onChange={set('address')}
                  aria-invalid={!!errors.address}
                  aria-describedby={errors.address ? 'co-address-error' : undefined}
                />
              </Field>
            )}

            <Field id="co-note" label="Remarque pour le livreur" optional>
              <textarea id="co-note" className="input input--area" rows={3} value={form.note} onChange={set('note')} />
            </Field>
          </fieldset>

          {sendError && (
            <p className="form-error form-send-error" role="alert">
              {sendError}
            </p>
          )}
          <button className="btn btn-primary btn-block btn-tall" type="submit" disabled={sending}>
            {sending ? 'Envoi…' : `Confirmer la commande · ${cartons(count)}`}
          </button>
          <p className="muted small form-foot">Vous ne payez rien maintenant : nous vous appelons pour le prix, puis vous payez à la réception.</p>
        </form>

        <aside className="checkout-summary glass" aria-labelledby="sum-title">
          <h2 id="sum-title" className="summary-title">
            Votre panier
          </h2>
          <ul className="summary-lines">
            {items.map(({ line, album }) => (
              <li key={line.id} className="summary-line">
                <AlbumImage album={album} />
                <div className="summary-body">
                  <p className="summary-name">{album.name}</p>
                  <p className="summary-meta">{album.perCarton ? `${cartonInfo(album)} · ${line.qty * album.perCarton} albums` : cartonInfo(album)}</p>
                  <div className="summary-actions">
                    <div className="stepper" role="group" aria-label={`Nombre de cartons, ${album.name}`}>
                      <button
                        type="button"
                        onClick={() => setQty(line.id, line.qty - 1)}
                        disabled={line.qty <= 1}
                        aria-label="Retirer un carton"
                      >
                        <Minus width={14} height={14} />
                      </button>
                      <span aria-live="polite">{line.qty}</span>
                      <button
                        type="button"
                        onClick={() => setQty(line.id, line.qty + 1)}
                        disabled={line.qty >= MAX_CARTONS}
                        aria-label="Ajouter un carton"
                      >
                        <Plus width={14} height={14} />
                      </button>
                    </div>
                    <button type="button" className="text-btn" onClick={() => remove(line.id)}>
                      Retirer
                    </button>
                  </div>
                </div>
                <p className="summary-price">{cartons(line.qty)}</p>
              </li>
            ))}
          </ul>
          <dl className="summary-totals">
            <div>
              <dt>Livraison</dt>
              <dd>{delivery.label}</dd>
            </div>
            <div className="summary-grand">
              <dt>Total</dt>
              <dd>{cartons(count)}</dd>
            </div>
          </dl>
          <p className="summary-note">Prix communiqué par téléphone après la commande.</p>
        </aside>
      </div>
    </main>
  )
}
