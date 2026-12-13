// Catalogue Sublimax.
// ⚠️ Les prix (en dinars algériens) sont des EXEMPLES : remplacez-les par vos vrais prix.
// Les caractéristiques reprennent ce qui est écrit sur l'emballage de chaque album.
// Images : photos produit détourées (scripts/detourer.mjs → public/albums/).
import IMAGES from './albums-images.json'

const base = import.meta.env.BASE_URL
const img = (n) => ({
  ...IMAGES[n],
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

export const getAlbum = (id) => ALBUMS.find((a) => a.id === id)

// Les 6 albums accrochés dans le couloir 3D (le mur du fond garde l'album de mariage).
export const GALLERY = ['super-heros', 'classique-dore', 'carrousel', 'fenetre-ivoire', 'ourson', 'croco-rouge']
  .map(getAlbum)
  .filter(Boolean)

// Prix en dinars algériens : « 2 900 DA »
const dzd = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 })
export const formatPrice = (n) => `${dzd.format(n).replace(/\u202f|\u00a0/g, '\u00a0')}\u00a0DA`
