import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ALBUMS, formatPrice, getAlbum } from '../data/albums.js'
import { useCart } from '../store/cart.jsx'
import { ArrowLeft, ArrowRight, Check, Minus, Plus } from '../components/Icons.jsx'

function NotFound() {
  return (
    <main id="contenu" className="page notfound">
      <h1 className="display">Cet album n'est pas accroché ici.</h1>
      <p className="section-lede">Le lien est peut-être ancien. Tous nos albums sont sur la page d'accueil.</p>
      <Link className="btn btn-primary" to="/" state={{ scrollTo: 'albums' }}>
        Voir les albums <ArrowRight />
      </Link>
    </main>
  )
}

export default function AlbumPage() {
  const { id } = useParams()
  const album = getAlbum(id)
  if (!album) return <NotFound />
  return <Product key={album.id} album={album} />
}

function Product({ album }) {
  const { add, setOpen, inCart } = useCart()
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(0)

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

  const others = useMemo(() => ALBUMS.filter((a) => a.id !== album.id), [album])

  return (
    <main id="contenu" className="page album-page">
      <div className="album-layout">
        <div className="album-stage">
          <Link className="back-link" to="/" state={{ scrollTo: 'albums' }}>
            <ArrowLeft /> Tous les albums
          </Link>
          <div className="stage-plinth">
            <img
              className="stage-album"
              src={album.image.src}
              width={album.image.w}
              height={album.image.h}
              alt={album.name}
              draggable="false"
            />
          </div>
        </div>

        <div className="album-panel">
          <h1 className="display album-title">
            {album.name}
            {inCart.has(album.id) && <span className="dot" aria-label="déjà dans votre panier" />}
          </h1>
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
            <div className="buy-price">
              <span className="buy-amount">{formatPrice(album.price * qty)}</span>
              <span className="buy-unit">
                {qty > 1 ? `${qty} × ${formatPrice(album.price)}` : 'prix indicatif, livraison en sus'}
              </span>
            </div>
            <div className="buy-row">
              <div className="stepper stepper--lg" role="group" aria-label="Quantité">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Retirer un exemplaire">
                  <Minus width={16} height={16} />
                </button>
                <span aria-live="polite">{qty}</span>
                <button onClick={() => setQty((q) => Math.min(20, q + 1))} disabled={qty >= 20} aria-label="Ajouter un exemplaire">
                  <Plus width={16} height={16} />
                </button>
              </div>
              <button className={`btn btn-primary btn-buy${added ? ' is-added' : ''}`} onClick={onAdd}>
                {added ? (
                  <>
                    <Check /> Ajouté au panier
                  </>
                ) : (
                  'Ajouter au panier'
                )}
                {added > 0 && <span className="stamp" key={added} aria-hidden="true" />}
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
                <img src={a.image.src} alt="" loading="lazy" draggable="false" />
                <span className="other-name">{a.name}</span>
                <span className="other-price">{formatPrice(a.price)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
