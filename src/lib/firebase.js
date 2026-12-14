import { firebaseConfig } from '../firebase-config.js'

// Tant que la clé n'est pas renseignée, le site tourne sans base (catalogue intégré, commandes en local).
export const firebaseReady = Boolean(firebaseConfig.apiKey)

let pending
/**
 * Base Firestore de la boutique, version « lite » (légère, sans temps réel), chargée à la demande :
 * la page s'affiche avec le catalogue intégré sans attendre Firebase, puis se met à jour.
 * @returns {Promise<{ db: import('firebase/firestore/lite').Firestore, fs: typeof import('firebase/firestore/lite') } | null>}
 */
export function loadDb() {
  if (!firebaseReady) return Promise.resolve(null)
  pending ??= Promise.all([import('firebase/app'), import('firebase/firestore/lite')])
    .then(([{ initializeApp }, fs]) => ({ db: fs.getFirestore(initializeApp(firebaseConfig)), fs }))
    .catch((err) => {
      pending = undefined
      throw err
    })
  return pending
}
