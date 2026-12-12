// Commandes et messages de contact.
// Pour l'instant ils sont gardés dans le navigateur (localStorage). Quand l'admin sera branché,
// il suffira de remplacer saveOrder / saveMessage par un appel à l'API : la forme des données reste la même.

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
const write = (key, list) => {
  try {
    localStorage.setItem(key, JSON.stringify(list))
  } catch {
    /* stockage plein ou bloqué : on n'empêche pas la commande */
  }
}

const ref = (prefix) =>
  `${prefix}-${Date.now().toString(36).slice(-4).toUpperCase()}${Math.random().toString(36).slice(2, 5).toUpperCase()}`

/**
 * @param {{ customer: object, delivery: object, items: Array, subtotal: number, shipping: number, total: number }} data
 */
export async function saveOrder(data) {
  const order = { id: ref('SBX'), createdAt: new Date().toISOString(), status: 'nouvelle', payment: 'à la livraison', ...data }
  write(ORDERS, [order, ...read(ORDERS)])
  return order
}

export async function saveMessage(data) {
  const message = { id: ref('MSG'), createdAt: new Date().toISOString(), status: 'non lu', ...data }
  write(MESSAGES, [message, ...read(MESSAGES)])
  return message
}

export const listOrders = () => read(ORDERS)
export const listMessages = () => read(MESSAGES)
