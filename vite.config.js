import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homeHead, writeSeoPages } from './scripts/seo-pages.mjs'

// Liens propres (sans #) : le site vit à la racine de albummariagealgerie.com (GitHub Pages, domaine perso).
// GitHub Pages ne connaît pas les routes React : 404.html (copie d'index.html) relance l'app sur
// n'importe quelle adresse. Les pages connues (accueil, albums, contact, CGV) ont en plus leur propre
// fichier HTML, servi avec le code 200 et ses balises pour Google : voir scripts/seo-pages.mjs.
// Le CSS du site est écrit dans la page (plus de fichier qui bloque le premier affichage sur mobile)
// et la police principale est préchargée.
function inlineCss(out) {
  const file = resolve(out, 'index.html')
  let html = readFileSync(file, 'utf8')
  html = html.replace(/<link rel="stylesheet"[^>]*href="\/assets\/([^"]+\.css)"[^>]*>/, (tag, name) => {
    const css = readFileSync(resolve(out, 'assets', name), 'utf8')
    return `<style>${css.replace(/<\/style/gi, '<\\/style')}</style>`
  })
  const font = readdirSync(resolve(out, 'assets')).find((f) => /^archivo-latin-wdth-normal-.*\.woff2$/.test(f))
  if (font) html = html.replace('<!--seo:start-->', `<link rel="preload" as="font" type="font/woff2" href="/assets/${font}" crossorigin />\n    <!--seo:start-->`)
  writeFileSync(file, html)
}

const seo = () => ({
  name: 'seo-pages',
  transformIndexHtml: (html) => html.replace('<!--seo-->', `<!--seo:start-->\n    ${homeHead()}\n    <!--seo:end-->`),
  async closeBundle() {
    if (process.env.VITEST) return
    const out = resolve(import.meta.dirname, 'dist')
    inlineCss(out)
    await writeSeoPages(out)
  },
})

export default defineConfig(() => ({
  base: '/',
  plugins: [react(), seo()],
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: { output: { manualChunks: (id) => (id.includes('three') || id.includes('@react-three') ? 'three' : undefined) } },
  },
  server: { port: 5173 },
}))
