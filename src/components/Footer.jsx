import { Link } from 'react-router-dom'
import { useGoToSection } from './Nav.jsx'

export default function Footer() {
  const goTo = useGoToSection()
  return (
    <footer className="footer">
      <div className="footer-top">
        <Link to="/" className="wordmark wordmark--lg" onClick={() => window.scrollTo(0, 0)}>
          Sublimax
        </Link>
        <nav className="footer-links" aria-label="Pied de page">
          <button type="button" onClick={() => goTo('albums')}>Albums</button>
          <button type="button" onClick={() => goTo('etapes')}>Comment ça marche</button>
        </nav>
      </div>
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} Sublimax · Albums photo</p>
        <p>Site de démonstration : prix indicatifs, aucun paiement réel. Photos d'exemple : Unsplash.</p>
      </div>
    </footer>
  )
}
