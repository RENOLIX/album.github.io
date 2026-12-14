import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { loadDb } from '../lib/firebase.js'
import { ALBUMS, RETIRED_IDS, fromDoc } from '../data/albums.js'
import { DELIVERY } from '../data/shop.js'

// Catalogue et tarifs de livraison, lus dans la base (modifiés depuis l'admin).
// La page s'affiche tout de suite avec la dernière version connue (gardée sur l'appareil),
// ou le catalogue intégré au site à la première visite, puis se met à jour en arrière-plan.
const CatalogContext = createContext(null)
const KEY = 'sublimax.catalog.v1'

function readCache() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null')
    return v && Array.isArray(v.products) ? v : null
  } catch {
    return null
  }
}

async function fetchCatalog() {
  const base = await loadDb()
  if (!base) return null
  const { db, fs } = base
  const [snap, ship] = await Promise.all([
    fs.getDocs(fs.collection(db, 'products')),
    fs.getDoc(fs.doc(db, 'settings', 'shipping')).catch(() => null),
  ])
  return {
    products: snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: null, updatedAt: null })),
    shipping: ship?.exists() ? { rates: ship.data().rates || null } : null,
  }
}

export function CatalogProvider({ children }) {
  const [data, setData] = useState(readCache)

  useEffect(() => {
    let alive = true
    let last = 0
    const refresh = () => {
      if (Date.now() - last < 30000) return
      last = Date.now()
      fetchCatalog()
        .then((next) => {
          if (!alive || !next) return
          setData(next)
          try {
            localStorage.setItem(KEY, JSON.stringify(next))
          } catch {
            /* stockage plein : sans importance */
          }
        })
        .catch(() => {})
    }
    refresh()
    // Retour sur l'onglet : on relit le catalogue (prix ou albums changés dans l'admin entre-temps).
    const onShow = () => document.visibilityState === 'visible' && refresh()
    document.addEventListener('visibilitychange', onShow)
    return () => {
      alive = false
      document.removeEventListener('visibilitychange', onShow)
    }
  }, [])

  const value = useMemo(() => {
    // Les anciens albums retirés sont ignorés. Tant que la base n'a pas encore les albums du site
    // (base vide, ou pas encore nettoyée par l'admin), on montre ceux du site, plus ceux ajoutés dans l'admin.
    const docs = (data?.products || []).filter((d) => !RETIRED_IDS.includes(d.id)).map((d) => fromDoc(d.id, d))
    const seeded = docs.some((d) => ALBUMS.some((a) => a.id === d.id))
    const all = [...(seeded ? docs : [...ALBUMS, ...docs])].sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
    const albums = all.filter((a) => a.visible)
    const byId = new Map(all.map((a) => [a.id, a]))
    const rates = data?.shipping?.rates
    /** Frais de livraison pour une wilaya et un mode ; null si le mode n'est pas proposé là-bas. */
    const fee = (mode, wilayaCode) => {
      const rate = rates?.[wilayaCode]
      if (rate && mode in rate) return rate[mode] === null || rate[mode] === undefined ? null : Number(rate[mode])
      return DELIVERY.find((d) => d.id === mode)?.fee ?? null
    }
    return { all, albums, getAlbum: (id) => byId.get(id), fee, live: docs.length > 0 }
  }, [data])

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

export const useCatalog = () => useContext(CatalogContext)
