import { useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../store/cart.jsx'
import { cartonInfo, cartons, MAX_CARTONS } from '../data/albums.js'
import { useCatalog } from '../store/catalog.jsx'
import AlbumImage from './AlbumImage.jsx'
import { useGoToSection } from './Nav.jsx'
import { Close, Minus, Plus } from './Icons.jsx'

export default function CartDrawer() {
  const { lines, count, open, setOpen, setQty, remove } = useCart()
  const { getAlbum } = useCatalog()
  const navigate = useNavigate()
  const panelRef = useRef(null)
  const closeRef = useRef(null)
  const goTo = useGoToSection()

  useEffect(() => {
    if (!open) return
    const prev = document.activeElement
    // Bloque le défilement sans décaler la page : la barre de défilement disparaît,
    // on rend exactement la largeur qu'elle libère (0 sur téléphone).
    const root = document.documentElement
    const before = document.body.getBoundingClientRect().width
    root.classList.add('is-locked')
    root.style.setProperty('--lock-gap', `${Math.max(0, document.body.getBoundingClientRect().width - before)}px`)
    closeRef.current?.focus({ preventScroll: true })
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
      root.classList.remove('is-locked')
      root.style.removeProperty('--lock-gap')
      prev?.focus?.({ preventScroll: true })
    }
  }, [open, setOpen])

  const checkout = () => {
    setOpen(false)
    navigate('/commande')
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

        {lines.length === 0 ? (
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
              Voir les albums
            </button>
          </div>
        ) : (
          <>
            <ul className="drawer-lines">
              {lines.map((line) => {
                const album = getAlbum(line.albumId)
                return (
                  <li key={line.id} className="line">
                    <Link to={`/album/${album.id}`} className="line-thumb" onClick={() => setOpen(false)}>
                      <AlbumImage album={album} />
                    </Link>
                    <div className="line-body">
                      <div className="line-top">
                        <p className="line-name">
                          {album.name}
                        </p>
                        <p className="line-price">{cartons(line.qty)}</p>
                      </div>
                      <p className="line-meta">{album.perCarton ? `${cartonInfo(album)} · ${line.qty * album.perCarton} albums` : cartonInfo(album)}</p>
                      <div className="line-actions">
                        <div className="stepper" role="group" aria-label={`Nombre de cartons, ${album.name}`}>
                          <button
                            onClick={() => setQty(line.id, line.qty - 1)}
                            disabled={line.qty <= 1}
                            aria-label="Retirer un carton"
                          >
                            <Minus width={16} height={16} />
                          </button>
                          <span aria-live="polite">{line.qty}</span>
                          <button
                            onClick={() => setQty(line.id, line.qty + 1)}
                            disabled={line.qty >= MAX_CARTONS}
                            aria-label="Ajouter un carton"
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
                <span>Total</span>
                <strong>{cartons(count)}</strong>
              </div>
              <p className="muted small">Nous vous appelons après la commande pour vous donner le prix. Paiement à la livraison.</p>
              <button className="btn btn-primary btn-block" onClick={checkout}>
                Passer commande
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
