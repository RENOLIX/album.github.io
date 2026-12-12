import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { getAlbum } from '../data/albums.js'

const KEY = 'sublimax.cart.v2'
const CartContext = createContext(null)

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    const lines = raw ? JSON.parse(raw) : []
    return Array.isArray(lines) ? lines.filter((l) => getAlbum(l.albumId)) : []
  } catch {
    return []
  }
}

const sameConfig = (a, b) => a.albumId === b.albumId

export function CartProvider({ children }) {
  const [lines, setLines] = useState(load)
  const [open, setOpen] = useState(false)
  const [lastAdded, setLastAdded] = useState(null)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(lines))
    } catch {
      // Stockage plein (vignettes trop lourdes) : le panier reste en mémoire.
    }
  }, [lines])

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
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, qty: Math.max(1, Math.min(20, qty)) } : l)))
  }, [])

  const remove = useCallback((id) => setLines((prev) => prev.filter((l) => l.id !== id)), [])
  const clear = useCallback(() => setLines([]), [])

  const value = useMemo(() => {
    const count = lines.reduce((n, l) => n + l.qty, 0)
    const total = lines.reduce((n, l) => n + getAlbum(l.albumId).price * l.qty, 0)
    const inCart = new Set(lines.map((l) => l.albumId))
    return { lines, count, total, inCart, add, setQty, remove, clear, open, setOpen, lastAdded }
  }, [lines, add, setQty, remove, clear, open, lastAdded])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export const useCart = () => useContext(CartContext)
