import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { cartonInfo, MAX_CARTONS } from '../data/albums.js'
import { useCatalog } from '../store/catalog.jsx'
import AlbumImage from '../components/AlbumImage.jsx'
import { useCart } from '../store/cart.jsx'
import { Check, Minus, Plus } from '../components/Icons.jsx'

/**
 * Loupe de la fiche produit : à la souris, la photo grossit dès qu'on la survole
 * et le zoom suit le pointeur (le point visé reste sous la souris).
 * Rien au doigt : sur téléphone la photo reste telle quelle.
 */
function useHoverZoom() {
  return useMemo(() => {
    let frame = 0
    const aim = (plinth, x, y) => {
      const img = plinth.querySelector('img.stage-album')
      if (!img) return
      // La position se calcule sur la photo au repos (offset*), pas sur la photo agrandie.
      const w = img.offsetWidth
      const h = img.offsetHeight
      if (!w || !h) return
      const box = plinth.getBoundingClientRect()
      const ox = img.offsetLeft + box.left + plinth.clientLeft
      const oy = img.offsetTop + box.top + plinth.clientTop
      const px = Math.min(100, Math.max(0, ((x - ox) / w) * 100))
      const py = Math.min(100, Math.max(0, ((y - oy) / h) * 100))
      plinth.style.setProperty('--zx', `${px}%`)
      plinth.style.setProperty('--zy', `${py}%`)
    }
    return {
      onPointerEnter(e) {
        if (e.pointerType !== 'mouse') return
        aim(e.currentTarget, e.clientX, e.clientY)
        e.currentTarget.classList.add('is-zoomed')
      },
      onPointerMove(e) {
        if (e.pointerType !== 'mouse') return
        const plinth = e.currentTarget
        const { clientX, clientY } = e
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(() => aim(plinth, clientX, clientY))
        if (!plinth.classList.contains('is-zoomed')) plinth.classList.add('is-zoomed')
      },
      onPointerLeave(e) {
        cancelAnimationFrame(frame)
        e.currentTarget.classList.remove('is-zoomed')
      },
    }
  }, [])
}

function NotFound() {
  return (
    <main id="contenu" className="page notfound">
      <h1 className="display">Cet album n'est pas accroché ici.</h1>
      <p className="section-lede">Le lien est peut-être ancien. Tous nos albums sont sur la page d'accueil.</p>
      <Link className="btn btn-primary" to="/" state={{ scrollTo: 'albums' }}>
        Voir les albums
      </Link>
    </main>
  )
}

export default function AlbumPage() {
  const { id } = useParams()
  const { getAlbum } = useCatalog()
  const album = getAlbum(id)
  if (!album || !album.visible) return <NotFound />
  return <Product key={album.id} album={album} />
}

function Product({ album }) {
  const { add, setOpen } = useCart()
  const { albums } = useCatalog()
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(0)
  const photos = album.photos?.length ? album.photos : [album.image]
  const [shown, setShown] = useState(0)
  const current = photos[Math.min(shown, photos.length - 1)]

  useEffect(() => {
    document.title = `${album.name} — Sublimax`
    return () => {
      document.title = 'Sublimax — Albums photo'
    }
  }, [album])

  useEffect(() => {
    if (!added) return
    const t = setTimeout(() => setAdded(0), 2600)
    return () => clearTimeout(t)
  }, [added])

  const onAdd = () => {
    add({ albumId: album.id, qty })
    setAdded((n) => n + 1)
  }

  const others = useMemo(() => albums.filter((a) => a.id !== album.id), [albums, album])
  const zoomHandlers = useHoverZoom()

  return (
    <main id="contenu" className="page album-page">
      <div className="album-layout">
        <div className="album-stage">
          <Link className="back-link" to="/" state={{ scrollTo: 'albums' }}>
           Tous les albums
          </Link>
          <div className="stage-plinth" {...zoomHandlers}>
            <AlbumImage key={current.src} album={album} photo={current} large className="stage-album" alt={album.name} />
          </div>
          {photos.length > 1 && (
            <ul className="stage-thumbs" aria-label="Photos de l’album">
              {photos.map((ph, i) => (
                <li key={ph.src}>
                  <button
                    type="button"
                    className={`stage-thumb${i === shown ? ' is-on' : ''}`}
                    aria-label={`Photo ${i + 1} sur ${photos.length}`}
                    aria-pressed={i === shown}
                    onClick={() => setShown(i)}
                    onMouseEnter={() => setShown(i)}
                  >
                    <AlbumImage album={album} photo={ph} loading="lazy" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="album-panel">
          <p className="album-eyebrow">{album.category}</p>
          <h1 className="album-title">{album.name}</h1>
          <p className="album-tag">{album.tagline}</p>
          <p className="album-desc">{album.description}</p>

          <dl className="specs">
            {album.specs.map((s) => (
              <div key={s}>
                <dt className="sr-only">Caractéristique</dt>
                <dd>{s}</dd>
              </div>
            ))}
          </dl>

          <div className="buy">
            <dl className="buy-facts">
              <div>
                <dt>Vente</dt>
                <dd>{cartonInfo(album)}</dd>
              </div>
              <div>
                <dt>Minimum</dt>
                <dd>1 carton</dd>
              </div>
              <div>
                <dt>Prix</dt>
                <dd>Par téléphone, après la commande</dd>
              </div>
            </dl>
            <p className="buy-qty-label" id="buy-qty">
              Nombre de cartons
              {album.perCarton ? <span> · {qty * album.perCarton} albums</span> : null}
            </p>
            <div className="buy-row">
              <div className="stepper stepper--lg" role="group" aria-labelledby="buy-qty">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Retirer un carton">
                  <Minus width={16} height={16} />
                </button>
                <span aria-live="polite">{qty}</span>
                <button onClick={() => setQty((q) => Math.min(MAX_CARTONS, q + 1))} disabled={qty >= MAX_CARTONS} aria-label="Ajouter un carton">
                  <Plus width={16} height={16} />
                </button>
              </div>
              <button className={`btn btn-primary btn-buy${added ? ' is-added' : ''}`} onClick={onAdd} disabled={album.soldOut}>
                {album.soldOut ? (
                  'Épuisé pour le moment'
                ) : added ? (
                  <>
                    <Check /> Ajouté au panier
                  </>
                ) : (
                  'Ajouter au panier'
                )}
              </button>
            </div>
            <p className={`buy-confirm${added ? ' is-visible' : ''}`} aria-live="polite">
              {added ? (
                <>
                  {album.name} est dans votre panier.{' '}
                  <button className="text-btn" onClick={() => setOpen(true)}>
                    Voir le panier
                  </button>
                </>
              ) : (
                ''
              )}
            </p>
          </div>
        </div>
      </div>

      <section className="section others" aria-labelledby="others-title">
        <h2 id="others-title" className="display display--sm">Dans la même galerie</h2>
        <ul className="others-row">
          {others.map((a) => (
            <li key={a.id}>
              <Link to={`/album/${a.id}`} className="other">
                <AlbumImage album={a} loading="lazy" />
                <span className="other-name">{a.name}</span>
                <span className="other-price">{cartonInfo(a)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
