import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useCatalog } from './catalog.jsx'
import { MAX_CARTONS } from '../data/albums.js'

const KEY = 'sublimax.cart.v2'
const CartContext = createContext(null)

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    const lines = raw ? JSON.parse(raw) : []
    return Array.isArray(lines) ? lines.filter((l) => l && typeof l.albumId === 'string') : []
  } catch {
    return []
  }
}

const sameConfig = (a, b) => a.albumId === b.albumId

export function CartProvider({ children }) {
  const { getAlbum } = useCatalog()
  const [all, setLines] = useState(load)
  // Un album retiré de la boutique disparaît du panier (la ligne revient s'il est remis en ligne).
  const lines = useMemo(() => all.filter((l) => getAlbum(l.albumId)?.visible), [all, getAlbum])
  const [open, setOpen] = useState(false)
  const [lastAdded, setLastAdded] = useState(null)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(all))
    } catch {
      // Stockage plein (vignettes trop lourdes) : le panier reste en mémoire.
    }
  }, [all])

  const add = useCallback((line) => {
    const entry = { ...line, id: crypto.randomUUID(), qty: line.qty ?? 1 }
    setLines((prev) => {
      const match = prev.find((l) => sameConfig(l, entry))
      if (match) return prev.map((l) => (l === match ? { ...l, qty: l.qty + entry.qty } : l))
      return [...prev, entry]
    })
    setLastAdded({ albumId: line.albumId, at: Date.now() })
  }, [])

  const setQty = useCallback((id, qty) => {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, qty: Math.max(1, Math.min(MAX_CARTONS, qty)) } : l)))
  }, [])

  const remove = useCallback((id) => setLines((prev) => prev.filter((l) => l.id !== id)), [])
  const clear = useCallback(() => setLines([]), [])

  const value = useMemo(() => {
    const count = lines.reduce((n, l) => n + l.qty, 0)
    const inCart = new Set(lines.map((l) => l.albumId))
    return { lines, count, inCart, add, setQty, remove, clear, open, setOpen, lastAdded }
  }, [lines, add, setQty, remove, clear, open, lastAdded])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export const useCart = () => useContext(CartContext)
