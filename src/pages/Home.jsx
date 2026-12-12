import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Hero from '../hero/Hero.jsx'
import { ALBUMS, formatPrice } from '../data/albums.js'
import { useCart } from '../store/cart.jsx'
import { scrollToSection } from '../lib/scroll.js'
import { ArrowRight } from '../components/Icons.jsx'

function Exhibit({ album, inCart }) {
  return (
    <article className="exhibit">
      <Link to={`/album/${album.id}`} className="exhibit-object" tabIndex={-1} aria-hidden="true">
        <img
          src={album.image.src}
          width={album.image.w}
          height={album.image.h}
          alt=""
          loading="lazy"
          decoding="async"
          draggable="false"
        />
      </Link>
      <div className="cartel">
        <h3 className="cartel-name">
          <Link to={`/album/${album.id}`}>{album.name}</Link>
          {inCart && <span className="dot" aria-label="dans votre panier" />}
        </h3>
        <p className="cartel-tag">{album.tagline}</p>
        <p className="cartel-meta">{album.specs.join(' · ')}</p>
        <p className="cartel-price">{formatPrice(album.price)}</p>
        <Link className="cartel-link" to={`/album/${album.id}`} aria-label={`Voir l'${album.name}`}>
          Voir l'album <ArrowRight />
        </Link>
      </div>
    </article>
  )
}

export default function Home() {
  const { state } = useLocation()
  const { inCart } = useCart()

  useEffect(() => {
    if (state?.scrollTo) {
      const id = state.scrollTo
      requestAnimationFrame(() => requestAnimationFrame(() => scrollToSection(id, true)))
    }
  }, [state])

  return (
    <>
      <Hero />

      <main id="contenu">
        <section id="albums" className="section wall" aria-labelledby="albums-title">
          <div className="section-head">
            <h2 id="albums-title" className="display">Les albums</h2>
            <p className="section-lede">
              Albums pour enfants, albums à fenêtre pour le mariage, classiques dorés ou effet croco : choisissez
              celui qui gardera vos photos.
            </p>
          </div>
          <div className="hang">
            {ALBUMS.map((a) => (
              <Exhibit key={a.id} album={a} inCart={inCart.has(a.id)} />
            ))}
          </div>
        </section>

        <section id="etapes" className="section steps" aria-labelledby="etapes-title">
          <h2 id="etapes-title" className="display">Comment ça marche</h2>
          <ol className="route">
            <li>
              <span className="route-n">1</span>
              <h3>Choisir</h3>
              <p>Parcourez la galerie et ouvrez l'album qui vous plaît pour voir ses caractéristiques.</p>
            </li>
            <li>
              <span className="route-n">2</span>
              <h3>Commander</h3>
              <p>Ajoutez-le au panier, choisissez la quantité, puis passez commande.</p>
            </li>
            <li>
              <span className="route-n">3</span>
              <h3>Remplir</h3>
              <p>Recevez votre album et glissez-y vos photos. Il ne reste plus qu'à le feuilleter.</p>
            </li>
          </ol>
        </section>

        <section className="section closing" aria-labelledby="closing-title">
          <div className="closing-frame" aria-hidden="true">
            <span>Vos photos</span>
          </div>
          <div className="closing-copy">
            <h2 id="closing-title" className="display">Le mur attend vos photos.</h2>
            <p className="section-lede">Neuf albums, du plus sage au plus coloré. Il y en a un pour chaque souvenir.</p>
            <button className="btn btn-primary" onClick={() => scrollToSection('albums')}>
              Voir les albums <ArrowRight />
            </button>
          </div>
        </section>
      </main>
    </>
  )
}
