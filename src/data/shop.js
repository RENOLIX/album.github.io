// Réglages de la boutique.
// ⚠️ Les frais de livraison sont des EXEMPLES : remplacez-les par vos vrais tarifs.

export const DELIVERY = [
  { id: 'domicile', label: 'Livraison à domicile', hint: 'Le livreur vous appelle avant de passer.', fee: 600 },
  { id: 'bureau', label: 'Retrait au bureau de livraison', hint: 'Vous récupérez le colis au bureau de votre wilaya.', fee: 400 },
]

// Numéros de la boutique (pied de page, page Contact, fiche Google).
export const PHONES = [
  { tel: '+213541378313', label: '0541 37 83 13' },
  { tel: '+213555502809', label: '0555 50 28 09' },
]

export const getDelivery = (id) => DELIVERY.find((d) => d.id === id) ?? DELIVERY[0]

// Les 58 wilayas, dans l'ordre officiel des codes.
export const WILAYAS = [
  'Adrar', 'Chlef', 'Laghouat', 'Oum El Bouaghi', 'Batna', 'Béjaïa', 'Biskra', 'Béchar', 'Blida', 'Bouira',
  'Tamanrasset', 'Tébessa', 'Tlemcen', 'Tiaret', 'Tizi Ouzou', 'Alger', 'Djelfa', 'Jijel', 'Sétif', 'Saïda',
  'Skikda', 'Sidi Bel Abbès', 'Annaba', 'Guelma', 'Constantine', 'Médéa', 'Mostaganem', "M'Sila", 'Mascara',
  'Ouargla', 'Oran', 'El Bayadh', 'Illizi', 'Bordj Bou Arreridj', 'Boumerdès', 'El Tarf', 'Tindouf', 'Tissemsilt',
  'El Oued', 'Khenchela', 'Souk Ahras', 'Tipaza', 'Mila', 'Aïn Defla', 'Naâma', 'Aïn Témouchent', 'Ghardaïa',
  'Relizane', 'Timimoun', 'Bordj Badji Mokhtar', 'Ouled Djellal', 'Béni Abbès', 'In Salah', 'In Guezzam',
  'Touggourt', 'Djanet', "El M'Ghair", 'El Meniaa',
].map((name, i) => ({ code: String(i + 1).padStart(2, '0'), name }))

// Numéro algérien : 05, 06 ou 07 suivi de 8 chiffres (on accepte aussi +213 / 00213).
export function normalizePhone(raw) {
  const digits = String(raw).replace(/[\s.\-()]/g, '')
  const local = digits.replace(/^(\+213|00213)/, '0')
  return /^0[5-7]\d{8}$/.test(local) ? local : null
}

export const formatPhone = (p) => p.replace(/^(\d{4})(\d{2})(\d{2})(\d{2})$/, '$1 $2 $3 $4')
