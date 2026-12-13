// Logo Sublimax : retire le fond blanc (« un-white » : alpha = noirceur, couleur dé-mélangée du blanc),
// recadre au plus juste et exporte en WebP transparent (public/logo.webp) + favicon.
// Usage : node scripts/logo.mjs
import sharp from 'sharp'
const { data, info } = await sharp('brand/logo-source.webp').flatten({ background: '#ffffff' }).toColourspace('srgb').raw().toBuffer({ resolveWithObject: true })
const { width: w, height: h, channels: ch } = info
if (ch !== 3) throw new Error('canaux : ' + ch)
const out = Buffer.alloc(w * h * 4)
for (let i = 0; i < w * h; i++) {
  const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2]
  let a = 1 - Math.min(r, g, b) / 255
  a = Math.min(1, Math.max(0, (a - 0.04) / 0.96)) // le gris très clair du fond part entièrement
  const un = (c) => (a > 0 ? Math.max(0, Math.min(255, Math.round((c - (1 - a) * 255) / a))) : 0)
  out[i * 4] = un(r); out[i * 4 + 1] = un(g); out[i * 4 + 2] = un(b); out[i * 4 + 3] = Math.round(a * 255)
}
const png = await sharp(out, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer()
const trimmed = await sharp(png).trim({ threshold: 1 }).toBuffer({ resolveWithObject: true })
console.log('trim', trimmed.info.width, trimmed.info.height)
const m = await sharp(trimmed.data).resize({ width: 900 }).webp({ quality: 90, alphaQuality: 100 }).toFile('public/logo.webp')
console.log('logo.webp', m.width, m.height, Math.round(m.size / 1024) + ' Ko')
