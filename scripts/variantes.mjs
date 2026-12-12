// Fabrique une taille allégée de chaque album détouré :
//   album-<n>-sm.webp (640 px de haut) pour le couloir 3D, le catalogue et les vignettes.
// La version pleine (album-<n>.webp) reste pour la fiche produit.
// Usage : node scripts/variantes.mjs   (après scripts/detourer.mjs)
import fs from 'node:fs'
import sharp from 'sharp'

sharp.cache(false)
sharp.concurrency(1)

const manifestPath = 'src/data/albums-images.json'
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))

for (const [n, entry] of Object.entries(manifest)) {
  const src = `public/${entry.src}`
  for (const [suffix, h, key] of [['sm', 640, 'srcSm']]) {
    const out = `albums/album-${n}-${suffix}.webp`
    await sharp(src)
      .resize({ height: h, withoutEnlargement: true })
      .webp({ quality: 74, alphaQuality: 80, effort: 5 })
      .toFile(`public/${out}`)
    entry[key] = out
  }
  console.log(n, 'ok')
}
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n')
