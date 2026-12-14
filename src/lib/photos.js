import { useEffect, useState } from 'react'
import { loadDb } from './firebase.js'

// Photos téléversées depuis l'admin : stockées en WebP compressé dans la collection « media »
// (plan Firebase gratuit, sans Storage). Un identifiant « m:<id> » désigne une de ces photos ;
// les autres valeurs sont des chemins vers les photos livrées avec le site (public/albums/…).
const cache = new Map() // id -> dataURL
const pending = new Map() // id -> Promise

export const isMedia = (id) => typeof id === 'string' && id.startsWith('m:')

export function loadMedia(id) {
  if (cache.has(id)) return Promise.resolve(cache.get(id))
  if (pending.has(id)) return pending.get(id)
  const p = loadDb()
    .then((base) => (base ? base.fs.getDoc(base.fs.doc(base.db, 'media', id.slice(2))) : null))
    .then((snap) => {
      const src = snap?.exists() ? snap.data().data : null
      if (src) cache.set(id, src)
      pending.delete(id)
      return src
    })
    .catch(() => {
      pending.delete(id)
      return null
    })
  pending.set(id, p)
  return p
}

export function primeMedia(id, src) {
  cache.set(id, src)
}

/** Adresse affichable d'une photo : chemin du site, ou photo de la base (chargée à la demande). */
export function usePhoto(ref) {
  const [src, setSrc] = useState(() => (isMedia(ref) ? cache.get(ref) || null : ref || null))
  useEffect(() => {
    if (!isMedia(ref)) {
      setSrc(ref || null)
      return undefined
    }
    let alive = true
    if (cache.has(ref)) {
      setSrc(cache.get(ref))
      return undefined
    }
    setSrc(null)
    loadMedia(ref).then((s) => {
      if (alive) setSrc(s)
    })
    return () => {
      alive = false
    }
  }, [ref])
  return src
}
