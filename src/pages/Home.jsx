import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Hero from '../hero/Hero.jsx'
import { ALBUMS, cartonInfo } from '../data/albums.js'
import { useCatalog } from '../store/catalog.jsx'
import AlbumImage from '../components/AlbumImage.jsx'
import { scrollToSection } from '../lib/scroll.js'

const CLOSING = ['aquarelle-fleurie', 'forever', 'hello-baby'].map((id) => ALBUMS.find((a) => a.id === id)).filter(Boolean)

function Exhibit({ album }) {
  return (
    <article className="exhibit">
      <Link to={`/album/${album.id}`} className="exhibit-object" tabIndex={-1} aria-hidden="true">
        <AlbumImage album={album} loading="lazy" decoding="async" />
      </Link>
      <div className="cartel">
        <h3 className="cartel-name">
          <Link to={`/album/${album.id}`}>{album.name}</Link>
        </h3>
        <p className="cartel-tag">{album.tagline}</p>
        <p className="cartel-meta">{album.specs.join(' · ')}</p>
        <p className="cartel-price">{cartonInfo(album)}</p>
        <Link className="cartel-link" to={`/album/${album.id}`} aria-label={`Voir l'${album.name}`}>
          Voir l'album
        </Link>
      </div>
    </article>
  )
}

export default function Home() {
  const { state } = useLocation()
  const { albums } = useCatalog() // albums en ligne, dans l'ordre réglé dans l'admin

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
            {albums.map((a) => (
              <Exhibit key={a.id} album={a} />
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

        <section className="closing" aria-labelledby="closing-title">
          <div className="closing-card">
            <div className="closing-blobs" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className="closing-copy">
              <h2 id="closing-title" className="display">Vos souvenirs méritent mieux qu'un téléphone.</h2>
              <p>Choisissez votre album, commandez en quelques minutes et recevez-le chez vous.</p>
              <div className="closing-actions">
                <button className="btn btn-primary" onClick={() => scrollToSection('albums')}>
                  Voir les albums
                </button>
                <Link to="/contact" className="closing-link">
                  Nous contacter
                </Link>
              </div>
            </div>
            <div className="closing-stack" aria-hidden="true">
              {CLOSING.map((a) => (
                <img key={a.id} src={a.image.srcSm} width={a.image.w} height={a.image.h} alt="" loading="lazy" decoding="async" draggable="false" />
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  )
}
