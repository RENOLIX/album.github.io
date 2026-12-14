import { useEffect, useState } from 'react'
import {
  addDoc, arrayUnion, collection, deleteDoc, doc, getDocs, onSnapshot, runTransaction, serverTimestamp, setDoc, updateDoc, writeBatch,
} from 'firebase/firestore'
import { adminDb as db } from './fb.js'
import { primeMedia } from '../lib/photos.js'
import { compressImage } from './image.js'
import { ALBUMS, RETIRED_IDS, toDoc } from '../data/albums.js'
import { DELIVERY, WILAYAS } from '../data/shop.js'

// ---------- Lecture en direct ----------
export function useCollection(path) {
  const [state, setState] = useState({ items: [], loading: true, error: null })
  useEffect(() => {
    if (!db) return undefined
    return onSnapshot(collection(db, path),
      (snap) => setState({ items: snap.docs.map((d) => ({ id: d.id, ...d.data() })), loading: false, error: null }),
      (error) => setState({ items: [], loading: false, error }))
  }, [path])
  return state
}

export function useDocument(path) {
  const [state, setState] = useState({ data: null, loading: true })
  useEffect(() => {
    if (!db) return undefined
    return onSnapshot(doc(db, path), (snap) => setState({ data: snap.exists() ? snap.data() : null, loading: false }),
      () => setState({ data: null, loading: false }))
  }, [path])
  return state
}

export const millis = (t) => (t?.toMillis ? t.toMillis() : typeof t === 'string' ? Date.parse(t) : 0)

// ---------- Photos ----------
/** Compresse et enregistre une photo ; renvoie { id: « m:<id> », w, h } pour la fiche produit. */
export async function uploadPhoto(file, uid) {
  const { data, w, h } = await compressImage(file)
  const ref = await addDoc(collection(db, 'media'), { data, w, h, by: uid || null, createdAt: serverTimestamp() })
  const id = `m:${ref.id}`
  primeMedia(id, data)
  return { id, w, h }
}

export async function deletePhoto(id) {
  if (id?.startsWith('m:')) await deleteDoc(doc(db, 'media', id.slice(2))).catch(() => {})
}

// ---------- Produits ----------
const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'album'

/** Enregistre un album. Nouveau : l'adresse de sa page vient de son nom (ex. /album/album-ourson-bleu). */
export async function saveProduct(id, data, user, taken = []) {
  const stamp = { updatedAt: serverTimestamp(), updatedBy: user?.name || user?.email || null }
  if (id) {
    await setDoc(doc(db, 'products', id), { ...data, ...stamp })
    return id
  }
  let newId = slug(data.name)
  for (let n = 2; taken.includes(newId); n += 1) newId = `${slug(data.name)}-${n}`
  await setDoc(doc(db, 'products', newId), { ...data, ...stamp, createdAt: serverTimestamp() })
  return newId
}

export async function deleteProduct(p) {
  await deleteDoc(doc(db, 'products', p.id))
  await deletePhoto(p.image)
  await Promise.all((p.gallery || []).map((g) => deletePhoto(g?.image)))
}

export const patchProduct = (id, data) => updateDoc(doc(db, 'products', id), { ...data, updatedAt: serverTimestamp() })

export async function reorderProducts(list) {
  const b = writeBatch(db)
  list.forEach((p, i) => b.update(doc(db, 'products', p.id), { order: i }))
  await b.commit()
}

/** Remplit la base avec les albums livrés avec le site (premier lancement, ou bouton « Importer »). */
export async function seedCatalog() {
  const b = writeBatch(db)
  ALBUMS.forEach((a) => b.set(doc(db, 'products', a.id), { ...toDoc(a), createdAt: serverTimestamp(), updatedAt: serverTimestamp() }))
  await b.commit()
}

/**
 * Met la base à jour avec les albums du site : efface les anciens albums retirés (RETIRED_IDS)
 * et ajoute ceux du site qui manquent. Les albums créés ou modifiés dans l'admin ne sont pas touchés.
 * Lancé tout seul à l'ouverture de l'admin ; ne fait rien quand tout est déjà à jour.
 */
export async function syncCatalog() {
  const snap = await getDocs(collection(db, 'products'))
  const have = new Map(snap.docs.map((d) => [d.id, d.data()]))
  const gone = RETIRED_IDS.filter((id) => have.has(id))
  const missing = ALBUMS.filter((a) => !have.has(a.id))
  if (!gone.length && !missing.length) return 0
  const b = writeBatch(db)
  gone.forEach((id) => b.delete(doc(db, 'products', id)))
  missing.forEach((a) => b.set(doc(db, 'products', a.id), { ...toDoc(a), createdAt: serverTimestamp(), updatedAt: serverTimestamp() }))
  await b.commit()
  // Photos téléversées des albums effacés : plus utilisées.
  await Promise.all(gone.flatMap((id) => [have.get(id)?.image, ...(have.get(id)?.gallery || []).map((g) => g?.image)]).map((x) => deletePhoto(x)))
  return gone.length + missing.length
}

// ---------- Commandes ----------
export const STATUSES = [
  { id: 'nouvelle', label: 'Nouvelle', hint: 'À appeler pour confirmer' },
  { id: 'confirmée', label: 'Confirmée', hint: 'Client joint, à préparer' },
  { id: 'expédiée', label: 'Expédiée', hint: 'Chez le livreur' },
  { id: 'livrée', label: 'Livrée', hint: 'Payée à la livraison' },
  { id: 'retournée', label: 'Retournée', hint: 'Refusée ou revenue' },
  { id: 'annulée', label: 'Annulée', hint: 'Annulée avant envoi' },
]
export const statusLabel = (id) => STATUSES.find((s) => s.id === id)?.label || id

export async function setOrderStatus(orderId, status, user) {
  await runTransaction(db, async (tx) => {
    const ref = doc(db, 'orders', orderId)
    const snap = await tx.get(ref)
    if (!snap.exists()) throw new Error('missing')
    tx.update(ref, {
      status,
      updatedAt: serverTimestamp(),
      history: arrayUnion({ status, at: new Date().toISOString(), by: user?.name || user?.email || 'admin' }),
    })
  })
}

export const setOrderNote = (orderId, adminNote) => updateDoc(doc(db, 'orders', orderId), { adminNote, updatedAt: serverTimestamp() })
export const deleteOrder = (orderId) => deleteDoc(doc(db, 'orders', orderId))

// ---------- Messages ----------
export const setMessageStatus = (id, status) => updateDoc(doc(db, 'messages', id), { status, updatedAt: serverTimestamp() })
export const deleteMessage = (id) => deleteDoc(doc(db, 'messages', id))

// ---------- Livraison ----------
export const defaultRates = () => {
  const rates = {}
  WILAYAS.forEach((w) => {
    rates[w.code] = Object.fromEntries(DELIVERY.map((d) => [d.id, d.fee]))
  })
  return rates
}
export const saveShipping = (rates) => setDoc(doc(db, 'settings', 'shipping'), { rates, updatedAt: serverTimestamp() })
