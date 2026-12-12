import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../store/cart.jsx'
import { formatPrice, getAlbum } from '../data/albums.js'
import { useGoToSection } from './Nav.jsx'
import { Close, Minus, Plus, ArrowRight, Check } from './Icons.jsx'

export default function CartDrawer() {
  const { lines, total, count, open, setOpen, setQty, remove, clear } = useCart()
  const [done, setDone] = useState(null)
  const panelRef = useRef(null)
  const closeRef = useRef(null)
  const goTo = useGoToSection()

  useEffect(() => {
    if (!open) return
    const prev = document.activeElement
    document.documentElement.classList.add('is-locked')
    closeRef.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
      if (e.key === 'Tab' && panelRef.current) {
        const f = panelRef.current.querySelectorAll('button, a[href], input, [tabindex]:not([tabindex="-1"])')
        if (!f.length) return
        const first = f[0]
        const last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.classList.remove('is-locked')
      prev?.focus?.()
    }
  }, [open, setOpen])

  useEffect(() => {
    if (!open) setDone(null)
  }, [open])

  const checkout = () => {
    setDone({ count, total, ref: `SBX-${Math.random().toString(36).slice(2, 7).toUpperCase()}` })
    clear()
  }

  return (
    <div className={`drawer${open ? ' is-open' : ''}`} inert={!open}>
      <div className="drawer-scrim" onClick={() => setOpen(false)} />
      <aside className="drawer-panel" role="dialog" aria-modal="true" aria-labelledby="drawer-title" ref={panelRef}>
        <div className="drawer-head">
          <h2 id="drawer-title">Panier</h2>
          <button ref={closeRef} className="icon-btn" onClick={() => setOpen(false)} aria-label="Fermer le panier">
            <Close />
          </button>
        </div>

        {done ? (
          <div className="drawer-done">
            <span className="done-mark" aria-hidden="true">
              <Check width={22} height={22} />
            </span>
            <h3>Commande de démonstration enregistrée</h3>
            <p>
              Référence <strong>{done.ref}</strong> · {done.count} album{done.count > 1 ? 's' : ''} ·{' '}
              {formatPrice(done.total)}
            </p>
            <p className="muted">
              Aucun paiement n'a été effectué : ce site est une démo. Le paiement en ligne sera branché ici.
            </p>
            <button className="btn btn-primary" onClick={() => setOpen(false)}>
              Continuer la visite
            </button>
          </div>
        ) : lines.length === 0 ? (
          <div className="drawer-empty">
            <p className="drawer-empty-title">Votre panier est vide.</p>
            <p className="muted">Choisissez un album dans la galerie : il apparaîtra ici.</p>
            <button
              className="btn btn-primary"
              onClick={() => {
                setOpen(false)
                goTo('albums')
              }}
            >
              Voir les albums <ArrowRight />
            </button>
          </div>
        ) : (
          <>
            <ul className="drawer-lines">
              {lines.map((line) => {
                const album = getAlbum(line.albumId)
                const unit = album.price
                return (
                  <li key={line.id} className="line">
                    <Link to={`/album/${album.id}`} className="line-thumb" onClick={() => setOpen(false)}>
                      <img src={album.image.src} alt="" />
                    </Link>
                    <div className="line-body">
                      <div className="line-top">
                        <p className="line-name">
                          {album.name}
                          <span className="dot" aria-hidden="true" />
                        </p>
                        <p className="line-price">{formatPrice(unit * line.qty)}</p>
                      </div>
                      <p className="line-meta">{album.specs.join(' · ')}</p>
                      <div className="line-actions">
                        <div className="stepper" role="group" aria-label={`Quantité, ${album.name}`}>
                          <button
                            onClick={() => setQty(line.id, line.qty - 1)}
                            disabled={line.qty <= 1}
                            aria-label="Retirer un exemplaire"
                          >
                            <Minus width={16} height={16} />
                          </button>
                          <span aria-live="polite">{line.qty}</span>
                          <button
                            onClick={() => setQty(line.id, line.qty + 1)}
                            disabled={line.qty >= 20}
                            aria-label="Ajouter un exemplaire"
                          >
                            <Plus width={16} height={16} />
                          </button>
                        </div>
                        <button className="text-btn" onClick={() => remove(line.id)}>
                          Retirer
                        </button>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
            <div className="drawer-foot">
              <div className="drawer-total">
                <span>Sous-total</span>
                <strong>{formatPrice(total)}</strong>
              </div>
              <p className="muted small">Livraison calculée à l'étape suivante.</p>
              <button className="btn btn-primary btn-block" onClick={checkout}>
                Passer commande <ArrowRight />
              </button>
              <p className="demo-note">Démo : aucun paiement réel n'est demandé.</p>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
