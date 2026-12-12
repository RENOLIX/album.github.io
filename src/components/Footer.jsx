import { Link } from 'react-router-dom'
import { useGoToSection } from './Nav.jsx'
import { ALBUMS, formatPrice } from '../data/albums.js'
import { DELIVERY } from '../data/shop.js'

const SHOP = ['super-heros', 'princesse', 'ourson', 'classique-dore', 'arabesque', 'croco-rose', 'papier-photo']
  .map((id) => ALBUMS.find((a) => a.id === id))
  .filter(Boolean)

const SERVICES = [
  { title: 'Livraison dans les 58 wilayas', text: 'À domicile ou au bureau de livraison le plus proche.' },
  { title: 'Paiement à la livraison', text: 'Vous payez en recevant votre colis, sans carte bancaire.' },
  { title: 'Commande en deux minutes', text: 'Un formulaire court, sans créer de compte.' },
]

export default function Footer() {
  const goTo = useGoToSection()
  const top = () => window.scrollTo(0, 0)
  return (
    <footer className="footer">
      <ul className="footer-services">
        {SERVICES.map((s) => (
          <li key={s.title}>
            <strong>{s.title}</strong>
            <span>{s.text}</span>
          </li>
        ))}
      </ul>

      <div className="footer-main">
        <div className="footer-brand">
          <Link to="/" className="wordmark" onClick={top}>
            Sublimax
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
          </ul>
        </nav>

        <div className="footer-col">
          <h2>Livraison</h2>
          <ul className="footer-fees">
            {DELIVERY.map((d) => (
              <li key={d.id}>
                <span>{d.label}</span>
                <span className="footer-fee">{formatPrice(d.fee)}</span>
              </li>
            ))}
          </ul>
          <p className="footer-note">Le livreur vous appelle avant de passer.</p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} Sublimax · Albums photo en Algérie</p>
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
