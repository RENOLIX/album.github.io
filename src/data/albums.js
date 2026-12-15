// Catalogue Sublimax.
// Aucun prix n’est affiché : les albums se vendent au carton, le prix est donné par téléphone après la commande.
// Les caractéristiques reprennent ce qui est écrit sur l'emballage de chaque album.
// Images : photos produit détourées (scripts/detourer.mjs → public/albums/).
import IMAGES from './albums-images.json'

const base = import.meta.env?.BASE_URL ?? '/' // aussi lu au build (pages SEO), hors de Vite
const img = (n) => ({
  ...IMAGES[n],
  path: IMAGES[n].src, // chemin relatif, enregistré tel quel dans la base
  pathSm: IMAGES[n].srcSm,
  src: base + IMAGES[n].src, // pleine taille (fiche produit)
  srcSm: base + IMAGES[n].srcSm, // 640 px (couloir 3D, catalogue, vignettes)
})

export const ALBUMS = [
  {
    id: 'aquarelle-fleurie',
    name: 'Album Aquarelle fleurie',
    tagline: 'Fleurs des champs à l’aquarelle, en quatre coloris.',
    description:
      'Une couverture rigide peinte à l’aquarelle : rose poudré, vert tendre, jaune soleil ou lilas « always love ». Un album doux pour les photos de famille, et un joli cadeau.',
    specs: ['Couverture rigide', '4 coloris : rose, vert, jaune, lilas'],
    image: img('p1'),
  },
  {
    id: 'hello-baby',
    name: 'Album Hello Baby',
    tagline: 'Petits animaux, ourson et ballons pour bébé.',
    description:
      'Deux modèles pour les premières photos : « Hello Baby! » rose avec ses lapins et son chaton, ou « BABY » blanc avec l’ourson aux ballons.',
    specs: ['2 modèles : rose ou blanc', 'Pour la naissance'],
    image: img('p2'),
  },
  {
    id: 'bouquet-blanc',
    name: 'Album Bouquet blanc',
    tagline: 'Roses blanches et lettres dorées.',
    description:
      'Un album de mariage blanc, avec un bouquet de roses blanches et le titre « Photos Album » doré sur la couverture. Pour garder les photos de la mariée et de la fête.',
    specs: ['Finitions dorées', 'Mariage'],
    image: img('p3'),
  },
  {
    id: 'pages-noires',
    name: 'Album pages noires',
    tagline: 'Pages noires et coins photo dorés.',
    description:
      'Un album à pages noires : on y fixe ses tirages avec des coins photo dorés, et on écrit ses souvenirs à côté. Un album à composer soi-même.',
    specs: ['Pages noires', 'Coins photo dorés', 'À composer soi-même'],
    image: img('p4'),
  },
  {
    id: 'forever',
    name: 'Album Forever',
    tagline: 'Rose, or ou blanc, arabesques fleuries.',
    description:
      'Une couverture brillante « Forever..... » ornée d’arabesques fleuries, en rose, en or ou en blanc. Un classique pour le mariage, les fiançailles ou la famille.',
    specs: ['3 coloris : rose, or, blanc', 'Couverture rigide brillante'],
    image: img('p5'),
  },
  {
    id: 'lin-bordeaux',
    name: 'Album Lin bordeaux',
    tagline: 'Toile bordeaux et fenêtre photo.',
    description:
      'Une couverture en toile bordeaux avec une fenêtre pour glisser votre photo préférée. Sobre et chaleureux, pour l’album de famille.',
    specs: ['Couverture toilée', 'Fenêtre photo sur la couverture'],
    image: img('p6'),
  },
  {
    id: 'our-wedding',
    name: 'Album Our Wedding',
    tagline: 'Blanc texturé, fenêtre photo et bandeau « Our Wedding ».',
    description:
      'Un album de mariage blanc au relief délicat, avec une fenêtre pour la photo des mariés et le bandeau « Our Wedding ». Le souvenir du grand jour, à feuilleter à deux.',
    specs: ['Couverture blanche en relief', 'Fenêtre photo', 'Mariage'],
    image: img('p7'),
  },
]

// Catégorie affichée en petites capitales sur les fiches de l'accueil.
export const CATEGORY_LIST = ['Enfants', 'Naissance', 'Mariage', 'Classique', 'Papier photo']
// Le rayon « Enfants & naissance » prend ces catégories ; « Mariage & classiques » prend les autres.
export const KIDS_CATEGORIES = ['Enfants', 'Naissance']
const CATEGORIES = {
  'aquarelle-fleurie': 'Classique',
  'hello-baby': 'Naissance',
  'bouquet-blanc': 'Mariage',
  'pages-noires': 'Classique',
  forever: 'Classique',
  'lin-bordeaux': 'Classique',
  'our-wedding': 'Mariage',
}
// Rayon « Les tendances », dans cet ordre.
const TRENDS = ['our-wedding', 'aquarelle-fleurie', 'hello-baby', 'forever', 'bouquet-blanc', 'lin-bordeaux', 'pages-noires']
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

// Anciens albums retirés du site le 14/12/2026 : ignorés même s'ils sont encore dans la base,
// et effacés de la base à la prochaine ouverture de l'admin.
export const RETIRED_IDS = [
  'super-heros', 'princesse', 'mariee-tresse', 'classique-dore', 'croco-blanc', 'croco-rose', 'croco-rouge',
  'fenetre-ivoire', 'arabesque', 'carrousel', 'photos-mosaique', 'papier-photo', 'premier-garcon', 'ourson',
]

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

// Les 6 albums accrochés dans le couloir 3D (le mur du fond garde la photo des mariés, « Our Wedding »).
export const GALLERY = ['aquarelle-fleurie', 'hello-baby', 'bouquet-blanc', 'pages-noires', 'forever', 'lin-bordeaux']
  .map(getAlbum)
  .filter(Boolean)

// Montants (admin : frais de livraison, anciennes commandes) : « 2 900 DA »
const dzd = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 })
export const formatPrice = (n) => `${dzd.format(n).replace(/\u202f|\u00a0/g, '\u00a0')}\u00a0DA`

// Vente au carton : la quantité commandée est un nombre de cartons (1 minimum).
export const MAX_CARTONS = 50
export const cartons = (n) => `${n}\u00a0carton${n > 1 ? 's' : ''}`
export const cartonInfo = (album) => (album?.perCarton ? `Carton de ${album.perCarton} albums` : 'Vendu au carton')
