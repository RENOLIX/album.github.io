import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Hero from '../hero/Hero.jsx'
import { ALBUMS, cartonInfo } from '../data/albums.js'
import { useCatalog } from '../store/catalog.jsx'
import AlbumImage from '../components/AlbumImage.jsx'
import { scrollToSection } from '../lib/scroll.js'
import { FAQ, homeLd, useSeo } from '../lib/seo.js'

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
        <Link className="cartel-link" to={`/album/${album.id}`} aria-label={`Voir l'album ${album.name}`}>
          Voir l'album
        </Link>
      </div>
    </article>
  )
}

export default function Home() {
  const { state } = useLocation()
  const { albums } = useCatalog() // albums en ligne, dans l'ordre réglé dans l'admin
  useSeo({ path: '/', ld: homeLd(albums.map(({ id, name }) => ({ id, name }))) })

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
              Albums photo de mariage, de naissance et de famille, formats 10x15 et 13x18 : choisissez celui qui
              gardera vos photos. Vendus au carton, livrés dans toute l'Algérie.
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

        <section id="guide" className="section guide" aria-labelledby="guide-title">
          <div className="section-head">
            <h2 id="guide-title" className="display">Album photo mariage en Algérie</h2>
            <p className="section-lede">
              Sublimax vend des albums photo en gros, au carton : albums de mariage, albums naissance et bébé,
              albums AMA et albums de famille, livrés dans les 58 wilayas.
            </p>
          </div>
          <div className="guide-cols">
            <article>
              <h3>Albums de mariage</h3>
              <p>
                Album Our Wedding à fenêtre photo, album Bouquet blanc aux lettres dorées, album Forever : des albums
                photo de mariage pour garder les photos de la mariée, de la fête et du grand jour, à feuilleter en
                famille.
              </p>
            </article>
            <article>
              <h3>Albums AMA, naissance et famille</h3>
              <p>
                Albums AMA en 10x15 et 13x18, albums naissance Hello Baby, albums aquarelle et albums à pages noires
                à composer soi-même : un album photo pour chaque souvenir, du bébé aux grandes fêtes.
              </p>
            </article>
            <article>
              <h3>Vente en gros au carton</h3>
              <p>
                Photographes, studios, librairies et revendeurs : commandez vos albums photo au carton, à partir d'un
                carton. Le prix est confirmé par téléphone, la livraison se fait d'Alger à Oran, Constantine, Sétif
                ou Tamanrasset, avec paiement à la livraison.
              </p>
            </article>
          </div>

          <div className="faq">
            <h2 className="faq-title">Questions fréquentes</h2>
            {FAQ.map(({ q, a }) => (
              <details key={q} className="faq-item">
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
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
