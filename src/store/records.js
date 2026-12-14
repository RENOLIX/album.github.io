// Commandes et messages de contact : envoyés dans la base Firebase, lus dans l'admin.
// Une copie reste aussi dans le navigateur du client (localStorage), au cas où.
import { loadDb } from '../lib/firebase.js'

const ORDERS = 'sublimax.orders.v1'
const MESSAGES = 'sublimax.messages.v1'

const read = (key) => {
  try {
    const v = JSON.parse(localStorage.getItem(key) || '[]')
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}
const keep = (key, item) => {
  try {
    localStorage.setItem(key, JSON.stringify([item, ...read(key)].slice(0, 30)))
  } catch {
    /* stockage plein ou bloqué : sans importance */
  }
}

const ref = (prefix) =>
  `${prefix}-${Date.now().toString(36).slice(-4).toUpperCase()}${Math.random().toString(36).slice(2, 5).toUpperCase()}`

// La base répond d'habitude en moins d'une seconde ; au-delà de 15 s on prévient le client.
const withTimeout = (p) =>
  Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 15000))])

/**
 * @param {{ customer: object, delivery: object, items: Array, subtotal: number, shipping: number, total: number }} data
 */
export async function saveOrder(data) {
  const number = ref('SBX')
  const order = { number, status: 'nouvelle', payment: 'à la livraison', ...data }
  const base = await withTimeout(loadDb())
  if (base) {
    const { db, fs } = base
    await withTimeout(fs.setDoc(fs.doc(db, 'orders', number), { ...order, createdAt: fs.serverTimestamp() }))
  }
  const local = { id: number, ...order, createdAt: new Date().toISOString() }
  keep(ORDERS, local)
  return local
}

export async function saveMessage(data) {
  const message = { ...data, status: 'non lu' }
  let id = ref('MSG')
  const base = await withTimeout(loadDb())
  if (base) {
    const { db, fs } = base
    const saved = await withTimeout(fs.addDoc(fs.collection(db, 'messages'), { ...message, createdAt: fs.serverTimestamp() }))
    id = saved.id
  }
  const local = { id, ...message, createdAt: new Date().toISOString() }
  keep(MESSAGES, local)
  return local
}
