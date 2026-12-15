import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { GALLERY } from '../data/albums.js'
import { useCatalog } from '../store/catalog.jsx'
import { scrollToSection } from '../lib/scroll.js'
import { useMedia } from '../lib/useMedia.js'
import IMAGES from '../data/albums-images.json'

// La 3D et les photos du couloir sont demandées dès le chargement de la page, en parallèle,
// au lieu d'attendre l'affichage du hero.
const corridorModule = import('./Corridor.jsx')
for (const a of GALLERY) new Image().src = a.image.srcSm
new Image().src = import.meta.env.BASE_URL + IMAGES.p7.src // photo des mariés, mur du fond
const Corridor = lazy(() => corridorModule)

// Constantes recopiées de Corridor.jsx pour ne pas charger three.js avant l'heure.
const BAY = 4.6
const CAM_START = 7
const CAM_END = -(GALLERY.length - 1) * BAY - 14 + 6.4

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

export default function Hero() {
  const navigate = useNavigate()
  const heroRef = useRef(null)
  const introRef = useRef(null)
  const barRef = useRef(null)
  const progress = useRef(0)
  const pointer = useRef({ x: 0, y: 0 })
  const [bay, setBay] = useState(0)
  const [atEnd, setAtEnd] = useState(false)
  const [active, setActive] = useState(true)
  const reduced = useMedia('(prefers-reduced-motion: reduce)')

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const el = heroRef.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const total = r.height - window.innerHeight
      const p = clamp(-r.top / total, 0, 1)
      progress.current = p

      const intro = introRef.current
      if (intro) {
        // le texte s'efface dès les premiers pixels de défilement (120 px), quelle que soit la longueur du couloir
        const s = Math.max(0, -r.top)
        const o = clamp(1 - s / 120, 0, 1)
        intro.style.opacity = String(o)
        intro.style.transform = `translate3d(0, ${(-Math.min(s, 120) * 0.5).toFixed(1)}px, 0)`
        intro.toggleAttribute('inert', o < 0.05)
      }
      if (barRef.current) barRef.current.style.transform = `scaleX(${p.toFixed(4)})`

      const camZ = CAM_START + (CAM_END - CAM_START) * p
      // l'album « en cours » est celui qu'on voit le mieux : plus loin devant sur un écran en hauteur
      const ahead = window.innerWidth / window.innerHeight < 0.85 ? 6.8 : 4.2
      setBay(clamp(Math.round(-(camZ - ahead) / BAY), 0, GALLERY.length - 1))
      setAtEnd(p > 0.93)
      setActive(r.bottom > 0 && r.top < window.innerHeight)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  const onPointerMove = useCallback((e) => {
    const r = e.currentTarget.getBoundingClientRect()
    pointer.current.x = ((e.clientX - r.left) / r.width) * 2 - 1
    pointer.current.y = ((e.clientY - r.top) / r.height) * 2 - 1
  }, [])

  const onOpen = useCallback((id) => navigate(`/album/${id}`), [navigate])

  const visit = () => window.scrollBy({ top: window.innerHeight * 0.85, behavior: reduced ? 'auto' : 'smooth' })

  // Noms et caractéristiques tels qu'enregistrés dans l'admin (les photos du couloir restent celles du site).
  const { getAlbum } = useCatalog()
  const live = useCallback((id) => getAlbum(id), [getAlbum])
  const album = live(GALLERY[bay].id) ?? GALLERY[bay]

  return (
    <section className="hero" ref={heroRef} aria-label="Galerie des albums">
      <div className="hero-stage" onPointerMove={onPointerMove}>
        <Suspense fallback={<div className="corridor-canvas corridor-fallback" />}>
          <Corridor
            progress={progress}
            pointer={pointer}
            onOpen={onOpen}
            active={active}
            reduced={reduced}
            live={live}
          />
        </Suspense>

        <div className="hero-intro" ref={introRef}>
          <h1 className="hero-title">
            Sortez vos photos <span className="nowrap">du téléphone.</span>
          </h1>
          <p className="hero-lede">
            Des albums photo pour ranger vos souvenirs : enfants, mariage, classiques dorés. Avancez dans la
            galerie et choisissez le vôtre.
          </p>
          <div className="hero-actions">
            <button className="btn btn-primary" onClick={() => scrollToSection('albums')}>
              Voir les albums
            </button>
            <button className="btn btn-ghost" onClick={visit}>
              Visiter la galerie
            </button>
          </div>
        </div>

        <div className={`hero-hud${atEnd ? ' is-hidden' : ''}`}>
          <div className="hud-cartel" aria-live="polite">
            <span className="hud-count">
              {String(bay + 1).padStart(2, '0')}
              <span aria-hidden="true"> / </span>
              <span className="sr-only"> sur </span>
              {String(GALLERY.length).padStart(2, '0')}
            </span>
            <span className="hud-name">
              <span className="hud-name-text">{album.name}</span>
            </span>
            <span className="hud-price">Au carton</span>
            <Link className="hud-link" to={`/album/${album.id}`} aria-label={`Voir l'${album.name}`}>
              Voir
            </Link>
          </div>
          <div className="hud-track" aria-hidden="true">
            <span ref={barRef} />
          </div>
          <button className="hud-skip" onClick={() => scrollToSection('albums', reduced)}>
            Passer la galerie
          </button>
        </div>

        <div className={`hero-end${atEnd ? ' is-visible' : ''}`} inert={!atEnd}>
          <p className="hero-end-title">Trouvez l'album de votre mariage.</p>
          <div className="hero-actions">
            <button className="btn btn-primary" onClick={() => scrollToSection('albums')}>
              Voir tous les albums
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
