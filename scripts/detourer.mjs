// Détoure les photos d'albums (fond blanc / gris clair) et les enregistre en WebP transparent.
// Un album est un bloc plein : pour chaque ligne et chaque colonne, on cherche où la
// luminosité quitte celle du fond (bords gauche/droite, haut/bas), on lisse ces bords,
// puis on garde l'intersection. Les albums blancs ou crème restent entiers.
// Usage : node scripts/detourer.mjs [fichier]   (lit raw-albums/, écrit public/albums/)
import sharp from 'sharp'
import { readdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import { join, parse } from 'node:path'

sharp.cache(false)
sharp.concurrency(1)
const IN = 'raw-albums'
const OUT = 'public/albums'
const MANIFEST = 'src/data/albums-images.json'
const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : {}
const only = process.argv[2]
const T = 7 // écart de luminosité qui signale l'album
const RUN = 10 // pixels consécutifs requis (ignore le bruit)

const median = (arr) => {
  const s = [...arr].sort((a, b) => a - b)
  return s[s.length >> 1]
}

// Premier indice où RUN valeurs consécutives s'écartent du fond.
function edge(get, n, bgv) {
  for (let i = 0; i + RUN < n; i++) {
    let ok = true
    for (let k = 0; k < RUN; k++)
      if (Math.abs(get(i + k) - bgv) <= T) {
        ok = false
        i += k
        break
      }
    if (ok) return i
  }
  return -1
}

function smooth(arr, r) {
  return arr.map((_, i) => {
    const win = []
    for (let k = i - r; k <= i + r; k++) if (arr[k] !== undefined && arr[k] >= 0) win.push(arr[k])
    return win.length > r ? median(win) : -1
  })
}

for (const file of readdirSync(IN).filter((f) => !only || f === only)) {
  const { name } = parse(file)
  const { data, info } = await sharp(join(IN, file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: w, height: h } = info
  const g = new Float32Array(w * h)
  for (let i = 0; i < w * h; i++) g[i] = (data[i * 4] + data[i * 4 + 1] + data[i * 4 + 2]) / 3
  const ref = (get) => median(Array.from({ length: 8 }, (_, k) => get(k)))

  const L = new Array(h).fill(-1)
  const R = new Array(h).fill(-1)
  for (let y = 0; y < h; y++) {
    const row = (x) => g[y * w + x]
    const rev = (x) => row(w - 1 - x)
    const l = edge(row, w, ref(row))
    const r = edge(rev, w, ref(rev))
    if (l >= 0 && r >= 0 && w - 1 - r > l) (L[y] = l), (R[y] = w - 1 - r)
  }
  const Tp = new Array(w).fill(-1)
  const B = new Array(w).fill(-1)
  for (let x = 0; x < w; x++) {
    const col = (y) => g[y * w + x]
    const rev = (y) => col(h - 1 - y)
    const t = edge(col, h, ref(col))
    const b = edge(rev, h, ref(rev))
    if (t >= 0 && b >= 0 && h - 1 - b > t) (Tp[x] = t), (B[x] = h - 1 - b)
  }
  // Une ligne (ou colonne) bien plus courte que l'album est un reste de fond : on l'écarte.
  const prune = (A, Z) => {
    const widths = A.map((a, i) => (a >= 0 ? Z[i] - a : -1)).filter((v) => v > 0)
    const med = median(widths)
    A.forEach((a, i) => {
      if (a >= 0 && Z[i] - a < med * 0.75) (A[i] = -1), (Z[i] = -1)
    })
  }
  prune(L, R)
  prune(Tp, B)
  const sL = smooth(L, 12)
  const sR = smooth(R, 12)
  const sT = smooth(Tp, 12)
  const sB = smooth(B, 12)

  const inside = (x, y) =>
    x >= 0 && y >= 0 && x < w && y < h && sL[y] >= 0 && sT[x] >= 0 && x >= sL[y] && x <= sR[y] && y >= sT[x] && y <= sB[x]

  let minX = w, minY = h, maxX = 0, maxY = 0
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      if (!inside(x, y)) {
        data[i * 4 + 3] = 0
        continue
      }
      const border = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1)
      data[i * 4 + 3] = border ? 140 : 255
      if (x < minX) minX = x
      if (y < minY) minY = y
      if (x > maxX) maxX = x
      if (y > maxY) maxY = y
    }

  const png = await sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left: minX, top: minY, width: maxX - minX + 1, height: maxY - minY + 1 })
    .resize({ height: 1200, withoutEnlargement: true })
    .png()
    .toBuffer()
  const outName = `album-${name}.webp`
  const meta = await sharp(png).webp({ quality: 86, alphaQuality: 90, effort: 2 }).toFile(join(OUT, outName))
  manifest[name] = { src: `albums/${outName}`, w: meta.width, h: meta.height }
  console.log(outName, meta.width, 'x', meta.height, `${Math.round(meta.size / 1024)} Ko`)
}

writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2))
