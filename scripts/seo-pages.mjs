// Pages pour Google, écrites à la fin du build :
// - une page HTML par adresse (album/<id>.html, contact.html…) avec son titre, sa description,
//   son aperçu de partage et ses données structurées : GitHub Pages la sert avec le code 200
//   (sans elle, il sert 404.html avec le code 404 et Google n'indexe pas la page) ;
// - 404.html pour les adresses inconnues (noindex) ;
// - sitemap.xml et robots.txt.
// Les albums sont lus dans la base (Firestore, lecture publique) ; à défaut, le catalogue du site.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { ALBUMS, RETIRED_IDS, fromDoc } from '../src/data/albums.js'
import { CONTACT_PAGE, SITE, TERMS_PAGE, albumMeta, headTags, homeLd, pageMeta } from '../src/lib/seo.js'

const PROJECT = 'album-cec1f'
const START = '<!--seo:start-->'
const END = '<!--seo:end-->'

// Valeur Firestore (format REST) → valeur JavaScript.
function val(v) {
  if ('stringValue' in v) return v.stringValue
  if ('integerValue' in v) return Number(v.integerValue)
  if ('doubleValue' in v) return v.doubleValue
  if ('booleanValue' in v) return v.booleanValue
  if ('nullValue' in v) return null
  if ('timestampValue' in v) return v.timestampValue
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(val)
  if ('mapValue' in v) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, val(x)]))
  return null
}

async function loadAlbums() {
  try {
    const url = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/products?pageSize=300`
    const res = await fetch(url, { signal: AbortSignal.timeout(15000) })
    if (!res.ok) throw new Error(res.status)
    const { documents = [] } = await res.json()
    const list = documents
      .map((d) => {
        const id = d.name.split('/').pop()
        const data = Object.fromEntries(Object.entries(d.fields || {}).map(([k, x]) => [k, val(x)]))
        return { ...fromDoc(id, data), updated: d.updateTime }
      })
      .filter((a) => !RETIRED_IDS.includes(a.id) && a.visible)
    if (list.length) return list.sort((a, b) => a.order - b.order)
  } catch (e) {
    console.warn('[seo] base injoignable, catalogue du site utilisé :', e.message)
  }
  return ALBUMS
}

export const homeHead = (albums = ALBUMS) => headTags(pageMeta({ path: '/', ld: homeLd(albums) }))
export const injectHead = (html, tags) => html.replace(new RegExp(`${START}[\\s\\S]*?${END}`), `${START}\n    ${tags}\n    ${END}`)

export async function writeSeoPages(out) {
  const index = readFileSync(resolve(out, 'index.html'), 'utf8')
  const albums = await loadAlbums()
  const today = new Date().toISOString().slice(0, 10)
  // Hors accueil, la page pré-écrite ne garde que la barre de navigation (le haut de l'accueil n'y a pas sa place).
  const navOnly = (html) => html.replace(/(<!--shell:start-->[\s\S]*?<\/header>)[\s\S]*?(<!--shell:end-->)/, '$1$2')
  const write = (file, meta) => {
    const path = resolve(out, file)
    mkdirSync(dirname(path), { recursive: true })
    const html = injectHead(index, headTags(meta))
    writeFileSync(path, file === 'index.html' ? html : navOnly(html))
  }

  write('index.html', pageMeta({ path: '/', ld: homeLd(albums) }))
  write('contact.html', pageMeta(CONTACT_PAGE))
  write('conditions-generales.html', pageMeta(TERMS_PAGE))
  for (const a of albums) write(`album/${a.id}.html`, albumMeta(a))
  write('404.html', pageMeta({ title: 'Page introuvable — Sublimax', noindex: true }))

  const img = (a) => {
    const m = albumMeta(a)
    return `\n    <image:image><image:loc>${m.image}</image:loc><image:title>${a.name.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</image:title></image:image>`
  }
  const urls = [
    { loc: '/', pri: '1.0', freq: 'weekly', extra: albums.map(img).join('') },
    ...albums.map((a) => ({ loc: `/album/${a.id}`, pri: '0.9', freq: 'weekly', mod: a.updated?.slice(0, 10), extra: img(a) })),
    { loc: '/contact', pri: '0.5', freq: 'monthly' },
    { loc: '/conditions-generales', pri: '0.3', freq: 'yearly' },
  ]
  writeFileSync(
    resolve(out, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls
  .map(
    (u) => `  <url>
    <loc>${SITE.url}${u.loc}</loc>
    <lastmod>${u.mod || today}</lastmod>
    <changefreq>${u.freq}</changefreq>
    <priority>${u.pri}</priority>${u.extra || ''}
  </url>`,
  )
  .join('\n')}
</urlset>
`,
  )
  writeFileSync(
    resolve(out, 'robots.txt'),
    `User-agent: *
Allow: /
Disallow: /admin
Disallow: /commande

Sitemap: ${SITE.url}/sitemap.xml
`,
  )
  console.log(`[seo] ${albums.length} albums, ${urls.length} adresses dans le sitemap`)
}
