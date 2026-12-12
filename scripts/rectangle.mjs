// Détourage des albums rectangulaires : on mesure les 4 bords (percentile robuste sur les
// lignes/colonnes centrales), puis on découpe un rectangle net aux coins légèrement arrondis.
// Usage : node scripts/rectangle.mjs 12 13 ...   (lit raw-albums/, écrit public/albums/)
import sharp from 'sharp'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
const MANIFEST = 'src/data/albums-images.json'
const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'))
const T = Number(process.env.T || 4), RUN = 12, INSET = 3, RX = 9
// Bords mesurés à la main quand le fond est trop proche de la couleur de l'album.
const OVERRIDES = { 10: { top: 246 } }
const pct = (a, p) => { const s = a.filter((v) => v >= 0).sort((x, y) => x - y); return s[Math.floor((s.length - 1) * p)] }
function edge(get, n) {
  const bg = [0, 1, 2, 3, 4, 5].map(get).sort((a, b) => a - b)[3]
  for (let i = 0; i + RUN < n; i++) {
    let ok = true
    for (let k = 0; k < RUN; k++) if (Math.abs(get(i + k) - bg) <= T) { ok = false; i += k; break }
    if (ok) return i
  }
  return -1
}
for (const id of process.argv.slice(2)) {
  const file = readdirSync('raw-albums').find((f) => f.startsWith(id + '.'))
  const { data, info } = await sharp(`raw-albums/${file}`).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: w, height: h } = info
  const g = (x, y) => { const i = (y * w + x) * 3; return (data[i] + data[i + 1] + data[i + 2]) / 3 }
  const L = [], R = [], Tp = [], B = []
  for (let y = Math.floor(h * 0.2); y < h * 0.8; y++) { L.push(edge((x) => g(x, y), w)); R.push(edge((x) => g(w - 1 - x, y), w)) }
  for (let x = Math.floor(w * 0.2); x < w * 0.8; x++) { Tp.push(edge((y) => g(x, y), h)); B.push(edge((y) => g(x, h - 1 - y), h)) }
  const left = pct(L, 0.5) + INSET, right = w - 1 - pct(R, 0.5) - INSET
  let top = pct(Tp, 0.5) + INSET, bottom = h - 1 - pct(B, 0.5) - INSET
  const o = OVERRIDES[id] || {}
  if (o.top) top = o.top
  const cw = right - left + 1, ch = bottom - top + 1
  const crop = await sharp(`raw-albums/${file}`).extract({ left, top, width: cw, height: ch }).ensureAlpha().toBuffer()
  const mask = Buffer.from(`<svg width="${cw}" height="${ch}"><rect width="${cw}" height="${ch}" rx="${RX}" ry="${RX}"/></svg>`)
  const png = await sharp(crop).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer()
  const out = `albums/album-${id}.webp`
  const meta = await sharp(png).resize({ height: 1200, withoutEnlargement: true }).webp({ quality: 86, alphaQuality: 90 }).toFile(`public/${out}`)
  manifest[id] = { src: out, w: meta.width, h: meta.height }
  console.log(id, { left, top, right, bottom }, meta.width, 'x', meta.height)
}
writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2))
