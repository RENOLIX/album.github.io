import { copyFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Liens propres (sans #) : le site vit dans /album.github.io/ sur GitHub Pages.
// GitHub Pages ne connaît pas les routes React : 404.html (copie d'index.html)
// relance l'app sur n'importe quelle adresse, et le routeur affiche la bonne page.
const spaFallback = () => ({
  name: 'spa-fallback-404',
  apply: 'build',
  closeBundle() {
    const out = resolve(import.meta.dirname, 'dist')
    copyFileSync(resolve(out, 'index.html'), resolve(out, '404.html'))
  },
})

export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/album.github.io/' : '/',
  plugins: [react(), spaFallback()],
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: { output: { manualChunks: (id) => (id.includes('three') || id.includes('@react-three') ? 'three' : undefined) } },
  },
  server: { port: 5173 },
}))
