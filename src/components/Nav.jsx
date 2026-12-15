import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useCart } from '../store/cart.jsx'
import { scrollToSection } from '../lib/scroll.js'
import { Bag } from './Icons.jsx'

const LINKS = [
  { id: 'albums', label: 'Albums' },
  { id: 'etapes', label: 'Comment ça marche' },
]

export function useGoToSection() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  return (id) => {
    if (pathname === '/' && scrollToSection(id)) return
    navigate('/', { state: { scrollTo: id } })
  }
}

export default function Nav() {
  const { count, setOpen, lastAdded } = useCart()
  const { pathname } = useLocation()
  const goTo = useGoToSection()
  const [solid, setSolid] = useState(pathname !== '/')

  useEffect(() => {
    const check = () => {
      const hero = document.querySelector('.hero')
      setSolid(!hero || hero.getBoundingClientRect().bottom < 72)
    }
    check()
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    return () => {
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }
  }, [pathname])

  return (
    <header className={`nav${solid ? ' is-solid' : ''}`}>
      <a className="skip-link" href="#contenu">
        Aller au contenu
      </a>
      <Link to="/" className="wordmark" aria-label="Sublimax, accueil" onClick={() => window.scrollTo(0, 0)}>
        <img src={import.meta.env.BASE_URL + 'logo.webp'} srcSet={`${import.meta.env.BASE_URL}logo-sm.webp 450w, ${import.meta.env.BASE_URL}logo.webp 900w`} sizes="(max-width: 700px) 9rem, 14rem" width="900" height="112" alt="" className="logo" />
      </Link>
      <nav className="nav-links" aria-label="Navigation principale">
        {LINKS.map((l) => (
          <button key={l.id} type="button" onClick={() => goTo(l.id)}>
            {l.label}
          </button>
        ))}
        <Link to="/contact" className="nav-link">
          Contact
        </Link>
      </nav>
      <div className="nav-actions">
        <Link to="/contact" className="nav-contact">
          Contact
        </Link>
        <button
          type="button"
          className="nav-cart"
          onClick={() => setOpen(true)}
          aria-label={`Panier, ${count} article${count > 1 ? 's' : ''}`}
        >
          <Bag />
          <span className="nav-cart-label">Panier</span>
          {count > 0 && (
            <span className="nav-cart-count" key={lastAdded?.at ?? 0}>
              {count}
            </span>
          )}
        </button>
        <button type="button" className="btn btn-primary btn-small" onClick={() => goTo('albums')}>
          Voir les albums
        </button>
      </div>
    </header>
  )
}
