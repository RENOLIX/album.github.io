import { Link } from 'react-router-dom'
import { useGoToSection } from './Nav.jsx'
import { ALBUMS } from '../data/albums.js'

const SHOP = ['our-wedding', 'aquarelle-fleurie', 'hello-baby', 'forever', 'bouquet-blanc', 'lin-bordeaux', 'pages-noires']
  .map((id) => ALBUMS.find((a) => a.id === id))
  .filter(Boolean)

export default function Footer() {
  const goTo = useGoToSection()
  const top = () => window.scrollTo(0, 0)
  return (
    <footer className="footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link to="/" className="wordmark" aria-label="Sublimax, accueil" onClick={top}>
            <img src={import.meta.env.BASE_URL + 'logo.webp'} width="900" height="112" alt="Sublimax" className="logo logo--lg" loading="lazy" />
          </Link>
          <p>
            Des albums photo pour sortir vos souvenirs du téléphone : enfants, naissance, mariage et grands
            classiques dorés.
          </p>
          <Link to="/contact" className="footer-cta">
            Nous écrire
          </Link>
        </div>

        <nav className="footer-col" aria-label="Boutique">
          <h2>Boutique</h2>
          <ul>
            {SHOP.map((a) => (
              <li key={a.id}>
                <Link to={`/album/${a.id}`} onClick={top}>
                  {a.name}
                </Link>
              </li>
            ))}
            <li>
              <button type="button" onClick={() => goTo('albums')}>
                Tous les albums
              </button>
            </li>
          </ul>
        </nav>

        <nav className="footer-col" aria-label="Aide">
          <h2>Aide</h2>
          <ul>
            <li>
              <button type="button" onClick={() => goTo('etapes')}>
                Comment ça marche
              </button>
            </li>
            <li>
              <Link to="/commande" onClick={top}>
                Passer commande
              </Link>
            </li>
            <li>
              <Link to="/contact" onClick={top}>
                Contact
              </Link>
            </li>
            <li>
              <Link to="/conditions-generales" onClick={top}>
                Conditions générales de vente
              </Link>
            </li>
          </ul>
        </nav>

      </div>

      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} Sublimax · Albums photo en Algérie ·{' '}
          <Link to="/conditions-generales" onClick={top} className="footer-legal">
            Conditions générales
          </Link>
        </p>
        <p>
          Developed by{' '}
          <a href="https://sitemagique.com" target="_blank" rel="noopener" className="footer-credit">
            SITEMAGIQUE
          </a>
        </p>
      </div>
    </footer>
  )
}
