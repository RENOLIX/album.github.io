// Catalogue Sublimax.
// Aucun prix n’est affiché : les albums se vendent au carton, le prix est donné par téléphone après la commande.
// Les caractéristiques reprennent ce qui est écrit sur l'emballage de chaque album.
// Images : photos produit détourées (scripts/detourer.mjs → public/albums/).
import IMAGES from './albums-images.json'

const base = import.meta.env.BASE_URL
const img = (n) => ({
  ...IMAGES[n],
  path: IMAGES[n].src, // chemin relatif, enregistré tel quel dans la base
  pathSm: IMAGES[n].srcSm,
  src: base + IMAGES[n].src, // pleine taille (fiche produit)
  srcSm: base + IMAGES[n].srcSm, // 640 px (couloir 3D, catalogue, vignettes)
})

export const ALBUMS = [
  {
    id: 'super-heros',
    name: 'Album Super-héros',
    tagline: 'POW ! ZOOM ! Pour les petits héros.',
    description:
      "Une couverture BD pleine de couleurs, avec un cadre central pour écrire le prénom. Un grand album pour ranger les photos d'enfance.",
    specs: ['300 photos', 'Couverture illustrée', 'Pour enfants'],
    price: 2900,
    image: img('2'),
  },
  {
    id: 'princesse',
    name: 'Album Princesse',
    tagline: 'Château, licorne et arc-en-ciel.',
    description:
      'Une couverture féerique « Mon Album Photo » : princesse, château rose, chatons et licorne. Le cadeau parfait pour les petites filles.',
    specs: ['Couverture rigide illustrée', 'Pour enfants'],
    price: 2700,
    image: img('3'),
  },
  {
    id: 'mariee-tresse',
    name: 'Album Fenêtre tressé',
    tagline: 'Blanc cassé, fenêtre photo, bas tressé.',
    description:
      'Couverture blanche surpiquée avec une fenêtre pour votre plus belle photo et une bande tressée en relief. Idéal pour un mariage.',
    specs: ['120 photos en pochettes', 'Fenêtre photo', 'Couverture surpiquée'],
    price: 2400,
    image: img('4'),
  },
  {
    id: 'classique-dore',
    name: 'Album Classique doré',
    tagline: 'Crème et dorure, fenêtre centrale.',
    description:
      "Une couverture crème encadrée d'arabesques dorées, avec une fenêtre photo au centre. Feuilles adhésives grand format.",
    specs: ['40 feuilles adhésives', 'Feuilles 315 × 325 mm', 'Dorure à chaud'],
    price: 3500,
    image: img('5'),
  },
  {
    id: 'croco-blanc',
    name: 'Album Croco blanc',
    tagline: 'Effet croco blanc, titre doré.',
    description:
      "Couverture blanche texturée façon croco, titre « Photo Album » doré. Un classique sobre pour tous les souvenirs.",
    specs: ['60 pages', '10 feuilles adhésives', 'Feuilles 225 × 290 mm'],
    price: 1900,
    image: img('6'),
  },
  {
    id: 'croco-rose',
    name: 'Album Croco rose',
    tagline: 'Rose métallisé, titre doré.',
    description:
      'Le même album en rose métallisé effet croco : il accroche la lumière et fait un très joli cadeau.',
    specs: ['60 pages', '10 feuilles adhésives', 'Feuilles 225 × 290 mm'],
    price: 1900,
    image: img('7'),
  },
  {
    id: 'croco-rouge',
    name: 'Album Croco rouge',
    tagline: 'Rouge métallisé, titre doré.',
    description:
      'Rouge brillant effet croco et titre doré : un album qui se voit dans la bibliothèque.',
    specs: ['60 pages', '10 feuilles adhésives', 'Feuilles 225 × 290 mm'],
    price: 1900,
    image: img('8'),
  },
  {
    id: 'fenetre-ivoire',
    name: 'Album Fenêtre ivoire',
    tagline: 'Ivoire matelassé, fenêtre photo.',
    description:
      'Couverture ivoire au motif matelassé, surpiquée, avec une fenêtre pour glisser la photo de votre choix. Format carré.',
    specs: ['40 feuilles adhésives', 'Feuilles 315 × 325 mm', 'Fenêtre photo'],
    price: 3300,
    image: img('9'),
  },
  {
    id: 'arabesque',
    name: 'Album Arabesque',
    tagline: 'Ivoire et grandes arabesques dorées.',
    description:
      "Un grand album carré ivoire orné d'arabesques dorées tout autour du titre. Pour les albums qu'on garde toute une vie.",
    specs: ['40 feuilles adhésives', 'Format carré', 'Décor doré'],
    price: 3500,
    image: img('10'),
  },
  {
    id: 'carrousel',
    name: 'Album Carrousel',
    tagline: 'Licornes, arc-en-ciel et nuages roses.',
    description:
      "Une couverture « Mon Album » toute rose : carrousel de licornes, ballons et arc-en-ciel. Pour garder les premières années de bébé.",
    specs: ['Couverture rigide illustrée', 'Pour bébé'],
    price: 2700,
    image: img('12'),
  },
  {
    id: 'photos-mosaique',
    name: 'Album Mosaïque',
    tagline: 'Motif aquarelle bleu et vert, titre jaune.',
    description:
      'Une couverture claire au motif aquarelle bleu et vert, avec « Photos » en lettres jaunes. Frais et facile à offrir.',
    specs: ['Couverture rigide', 'Motif aquarelle'],
    price: 2200,
    image: img('13'),
  },
  {
    id: 'papier-photo',
    name: 'Papier photo brillant',
    tagline: 'Format 10 × 15 cm, finition brillante.',
    description:
      'Du papier photo brillant pour imprimer vos photos chez vous, sur imprimante jet d’encre. Il sèche en 10 secondes.',
    specs: ['100 feuilles', '10 × 15 cm', 'Jet d’encre'],
    price: 1500,
    image: img('14'),
  },
  {
    id: 'premier-garcon',
    name: 'Album Mon premier garçon',
    tagline: 'Vert menthe, lettres rose doré.',
    description:
      'Un album de naissance vert menthe, « My first Boy baby » en lettres rose doré dans une couronne de feuillage. Pour suivre bébé mois après mois.',
    specs: ['Album de naissance', 'Dorure rose'],
    price: 2500,
    image: img('15'),
  },
  {
    id: 'ourson',
    name: 'Album Ourson',
    tagline: 'Ourson, cœur rose et ruban.',
    description:
      'Un ourson tout doux qui tient un cœur rose, sur un ciel bleu et rose avec un grand ruban. Le cadeau idéal pour une naissance.',
    specs: ['Couverture rigide illustrée', 'Pour enfants'],
    price: 2600,
    image: img('16'),
  },
]

// Catégorie affichée en petites capitales sur les fiches de l'accueil.
export const CATEGORY_LIST = ['Enfants', 'Naissance', 'Mariage', 'Classique', 'Papier photo']
// Le rayon « Enfants & naissance » prend ces catégories ; « Mariage & classiques » prend les autres.
export const KIDS_CATEGORIES = ['Enfants', 'Naissance']
const CATEGORIES = {
  'super-heros': 'Enfants',
  princesse: 'Enfants',
  carrousel: 'Naissance',
  ourson: 'Naissance',
  'premier-garcon': 'Naissance',
  'mariee-tresse': 'Mariage',
  'fenetre-ivoire': 'Mariage',
  'classique-dore': 'Classique',
  arabesque: 'Classique',
  'croco-blanc': 'Classique',
  'croco-rose': 'Classique',
  'croco-rouge': 'Classique',
  'photos-mosaique': 'Classique',
  'papier-photo': 'Papier photo',
}
// Rayon « Les tendances », dans cet ordre.
const TRENDS = ['classique-dore', 'carrousel', 'super-heros', 'fenetre-ivoire', 'ourson', 'arabesque', 'croco-rose', 'princesse', 'premier-garcon', 'mariee-tresse']
const rank = (id) => (TRENDS.includes(id) ? TRENDS.indexOf(id) : TRENDS.length + ALBUMS.findIndex((a) => a.id === id))
for (const a of ALBUMS) {
  a.category = CATEGORIES[a.id] ?? 'Album'
  a.trend = TRENDS.includes(a.id)
  a.order = rank(a.id)
  a.visible = true
  a.photos = [a.image]
  a.soldOut = false
}

export const getAlbum = (id) => ALBUMS.find((a) => a.id === id)

// ---------- Base de données (Firestore, collection « products ») ----------
// Une photo est soit un chemin du site (« albums/album-2.webp »), soit « m:<id> » (photo téléversée).
const resolve = (p) => (!p ? '' : p.startsWith('m:') || /^(https?:|data:)/.test(p) ? p : base + p)

const photo = (path, pathSm, w, h) => ({
  path: path || '',
  pathSm: pathSm || path || '',
  src: resolve(path),
  srcSm: resolve(pathSm || path),
  w: w || 1000,
  h: h || 1200,
})

/** Album de la base → album affiché par la boutique. */
export function fromDoc(id, d) {
  const image = photo(d.image, d.imageSm, d.w, d.h)
  const gallery = (Array.isArray(d.gallery) ? d.gallery : []).filter((g) => g?.image).map((g) => photo(g.image, g.imageSm, g.w, g.h))
  return {
    id,
    name: d.name || 'Album',
    tagline: d.tagline || '',
    description: d.description || '',
    specs: Array.isArray(d.specs) ? d.specs.filter(Boolean) : [],
    perCarton: Number.isInteger(Number(d.perCarton)) && Number(d.perCarton) > 0 ? Number(d.perCarton) : null,
    category: d.category || 'Album',
    trend: Boolean(d.trend),
    order: Number.isFinite(d.order) ? d.order : 999,
    visible: d.visible !== false,
    soldOut: Boolean(d.soldOut),
    image,
    photos: [image, ...gallery], // la principale puis la galerie (page de l'album)
  }
}

/** Album intégré au site → document de la base (premier remplissage depuis l'admin). */
export const toDoc = (a) => ({
  name: a.name,
  tagline: a.tagline,
  description: a.description,
  specs: a.specs,
  perCarton: a.perCarton ?? null,
  category: a.category,
  trend: a.trend,
  order: a.order,
  visible: true,
  soldOut: false,
  image: a.image.path,
  imageSm: a.image.pathSm,
  w: a.image.w,
  h: a.image.h,
})

// Les 6 albums accrochés dans le couloir 3D (le mur du fond garde l'album de mariage).
export const GALLERY = ['super-heros', 'classique-dore', 'carrousel', 'fenetre-ivoire', 'ourson', 'croco-rouge']
  .map(getAlbum)
  .filter(Boolean)

// Montants (admin : frais de livraison, anciennes commandes) : « 2 900 DA »
const dzd = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 })
export const formatPrice = (n) => `${dzd.format(n).replace(/\u202f|\u00a0/g, '\u00a0')}\u00a0DA`

// Vente au carton : la quantité commandée est un nombre de cartons (1 minimum).
export const MAX_CARTONS = 50
export const cartons = (n) => `${n}\u00a0carton${n > 1 ? 's' : ''}`
export const cartonInfo = (album) => (album?.perCarton ? `Carton de ${album.perCarton} albums` : 'Vendu au carton')
