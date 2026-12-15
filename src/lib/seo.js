// Référencement : un seul endroit pour le titre, la description, l'adresse canonique,
// l'aperçu de partage (Facebook, WhatsApp…) et les données structurées Google de chaque page.
// Utilisé par le site (hook useSeo) et au moment du build (pages pré-générées, sitemap).
import { useEffect } from 'react'
import { PHONES } from '../data/shop.js'

export const SITE = {
  url: 'https://albummariagealgerie.com',
  name: 'Sublimax',
  title: 'Album photo mariage Algérie — Albums AMA en gros, vendus au carton | Sublimax',
  description:
    "Albums photo de mariage, naissance et famille en Algérie : albums AMA, Our Wedding, Forever, aquarelle, pages noires. Vente en gros au carton, livraison dans les 58 wilayas.",
  image: '/og.jpg',
  locale: 'fr_DZ',
}

// Mots-clés travaillés dans les textes du site (la balise keywords est ignorée par Google, mais lue par d'autres moteurs).
export const KEYWORDS = [
  'album photo', 'album mariage', 'album photo mariage', 'album photo mariage Algérie', 'album AMA', 'albums AMA',
  'album photo AMA', 'album naissance', 'album bébé', 'album photo bébé', 'album photo famille', 'album photo 10x15',
  'album photo 13x18', 'album 100 photos', 'album photo en gros', 'grossiste album photo Algérie',
  'album photo pas cher Algérie', 'album photo Alger', 'album photo Oran', 'album photo Constantine', 'album de mariage',
  'album Our Wedding', 'album Forever', 'album photo DZ',
]

const abs = (p) => (!p ? SITE.url + SITE.image : /^https?:/.test(p) ? p : SITE.url + (p.startsWith('/') ? p : '/' + p))

/** Image utilisable par Google et les réseaux (les photos téléversées « m:… » ou data: ne le sont pas). */
export const shareImage = (album) => {
  const p = album?.image?.path || album?.image?.src || ''
  return p && !p.startsWith('m:') && !p.startsWith('data:') ? abs(p.replace(/^https?:\/\/[^/]+/, '')) : abs(SITE.image)
}

// ---------- Données structurées ----------
export const ORG = {
  '@type': 'Store',
  '@id': SITE.url + '/#boutique',
  name: SITE.name,
  alternateName: 'Album Mariage Algérie',
  url: SITE.url + '/',
  logo: SITE.url + '/logo.webp',
  image: abs(SITE.image),
  description: SITE.description,
  areaServed: { '@type': 'Country', name: 'Algérie' },
  address: { '@type': 'PostalAddress', addressCountry: 'DZ' },
  telephone: PHONES[0].tel,
  contactPoint: PHONES.map((p) => ({ '@type': 'ContactPoint', telephone: p.tel, contactType: 'customer service', areaServed: 'DZ', availableLanguage: ['fr', 'ar'] })),
  currenciesAccepted: 'DZD',
  paymentAccepted: 'Paiement à la livraison',
}

export const WEBSITE = {
  '@type': 'WebSite',
  '@id': SITE.url + '/#site',
  url: SITE.url + '/',
  name: SITE.name,
  alternateName: 'Album Mariage Algérie',
  inLanguage: 'fr-DZ',
  publisher: { '@id': ORG['@id'] },
}

export const FAQ = [
  {
    q: 'Où acheter un album photo de mariage en Algérie ?',
    a: "Sur Sublimax : choisissez votre album photo de mariage (Our Wedding, Bouquet blanc, Forever…), commandez en ligne et nous vous livrons dans les 58 wilayas, d'Alger à Oran, Constantine ou Tamanrasset.",
  },
  {
    q: 'Vendez-vous les albums AMA ?',
    a: "Oui. Nous proposons des albums photo dans l'esprit AMA : couvertures rigides, fenêtre photo, finitions dorées, formats 10x15 et 13x18 de 100 photos, pour le mariage, la naissance et la famille.",
  },
  {
    q: 'Comment sont vendus les albums ?',
    a: "Les albums sont vendus au carton, à partir d'un carton. Le nombre d'albums par carton est indiqué sur chaque fiche. Après votre commande, nous vous appelons pour confirmer le prix et la livraison.",
  },
  {
    q: 'Livrez-vous partout en Algérie ?',
    a: 'Oui, la livraison se fait à domicile ou au bureau de livraison de votre wilaya, dans toute l’Algérie. Le paiement se fait à la livraison.',
  },
  {
    q: 'Quels formats de photos peut-on glisser dans les albums ?',
    a: 'Nos albums accueillent les tirages classiques 10x15 et 13x18, selon le modèle. Les albums à pages noires se composent librement avec des coins photo.',
  },
]
export const FAQ_LD = {
  '@type': 'FAQPage',
  mainEntity: FAQ.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
}

export const breadcrumb = (items) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE.url + path })),
})

export const productLd = (album) => ({
  '@type': 'Product',
  '@id': `${SITE.url}/album/${album.id}#produit`,
  name: album.name,
  description: album.description || album.tagline,
  image: [shareImage(album)],
  sku: album.id,
  category: `Album photo ${album.category ? '· ' + album.category : ''}`.trim(),
  brand: { '@type': 'Brand', name: SITE.name },
  url: `${SITE.url}/album/${album.id}`,
  additionalProperty: [
    album.perCarton ? { '@type': 'PropertyValue', name: 'Albums par carton', value: album.perCarton } : null,
    ...(album.specs || []).map((s) => ({ '@type': 'PropertyValue', name: 'Caractéristique', value: s })),
  ].filter(Boolean),
})

export const homeLd = (albums) => [
  ORG,
  WEBSITE,
  {
    '@type': 'ItemList',
    name: 'Albums photo mariage, naissance et famille',
    itemListElement: albums.map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE.url}/album/${a.id}`, name: a.name })),
  },
  FAQ_LD,
]

export const CONTACT_PAGE = {
  title: 'Contact — Albums photo mariage et albums AMA en gros | Sublimax',
  description: 'Contactez Sublimax pour vos albums photo de mariage, naissance et famille : commandes au carton, revendeurs et photographes, livraison partout en Algérie.',
  path: '/contact',
}
export const TERMS_PAGE = {
  title: 'Conditions générales de vente — Albums photo au carton | Sublimax',
  description: "Conditions générales de vente Sublimax : commande d'albums photo au carton, prix confirmé par téléphone, livraison dans les 58 wilayas d'Algérie, paiement à la livraison.",
  path: '/conditions-generales',
}

/** Titre et description d'une fiche album. */
export const albumMeta = (album) => {
  const kind = album.category && album.category !== 'Album' ? `album photo ${album.category.toLowerCase()}` : 'album photo'
  const carton = album.perCarton ? `carton de ${album.perCarton} albums` : 'vendu au carton'
  return pageMeta({
    title: `${album.name} — ${kind[0].toUpperCase() + kind.slice(1)} en Algérie | Sublimax`,
    description: `${album.name} : ${(album.description || album.tagline || '').replace(/\s+/g, ' ').trim()} ${carton[0].toUpperCase() + carton.slice(1)}, livraison dans les 58 wilayas, paiement à la livraison.`.slice(0, 300),
    path: `/album/${album.id}`,
    image: shareImage(album),
    type: 'product',
    ld: [ORG, productLd(album), breadcrumb([['Accueil', '/'], ['Albums', '/#albums'], [album.name, `/album/${album.id}`]])],
  })
}

/** Tout ce qu'une page déclare pour les moteurs. */
export function pageMeta({ title, description, path = '/', image, ld = [], noindex = false, type = 'website' }) {
  return {
    title: title || SITE.title,
    description: description || SITE.description,
    url: SITE.url + (path === '/' ? '/' : path),
    image: image || abs(SITE.image),
    type,
    noindex,
    ld: { '@context': 'https://schema.org', '@graph': ld.length ? ld : [ORG, WEBSITE] },
  }
}

/** Balises <head> en texte (pages pré-générées au build). */
export function headTags(m) {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  return [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}" />`,
    `<meta name="keywords" content="${esc(KEYWORDS.join(', '))}" />`,
    `<meta name="robots" content="${m.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1'}" />`,
    `<link rel="canonical" href="${m.url}" />`,
    `<link rel="alternate" hreflang="fr-DZ" href="${m.url}" />`,
    `<link rel="alternate" hreflang="x-default" href="${m.url}" />`,
    `<meta property="og:site_name" content="${SITE.name}" />`,
    `<meta property="og:locale" content="${SITE.locale}" />`,
    `<meta property="og:type" content="${m.type}" />`,
    `<meta property="og:title" content="${esc(m.title)}" />`,
    `<meta property="og:description" content="${esc(m.description)}" />`,
    `<meta property="og:url" content="${m.url}" />`,
    `<meta property="og:image" content="${m.image}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(m.title)}" />`,
    `<meta name="twitter:description" content="${esc(m.description)}" />`,
    `<meta name="twitter:image" content="${m.image}" />`,
    `<script type="application/ld+json" id="ld-page">${JSON.stringify(m.ld).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ')
}

// ---------- Dans le navigateur : mise à jour à chaque changement de page ----------
function setMeta(attr, key, value) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', value)
}
function setLink(rel, href, extra = '') {
  let el = document.head.querySelector(`link[rel="${rel}"]${extra}`)
  if (!el) {
    el = document.createElement('link')
    el.rel = rel
    document.head.appendChild(el)
  }
  el.href = href
}

export function useSeo(opts) {
  const key = JSON.stringify(opts)
  useEffect(() => {
    const m = opts.album ? albumMeta(opts.album) : pageMeta(opts)
    document.title = m.title
    setMeta('name', 'description', m.description)
    setMeta('name', 'robots', m.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1')
    setLink('canonical', m.url)
    setMeta('property', 'og:type', m.type)
    setMeta('property', 'og:title', m.title)
    setMeta('property', 'og:description', m.description)
    setMeta('property', 'og:url', m.url)
    setMeta('property', 'og:image', m.image)
    setMeta('name', 'twitter:title', m.title)
    setMeta('name', 'twitter:description', m.description)
    setMeta('name', 'twitter:image', m.image)
    let s = document.getElementById('ld-page')
    if (!s) {
      s = document.createElement('script')
      s.type = 'application/ld+json'
      s.id = 'ld-page'
      document.head.appendChild(s)
    }
    s.textContent = JSON.stringify(m.ld)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
}
