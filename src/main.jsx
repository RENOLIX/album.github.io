import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/archivo/wdth.css'
import './styles.css'
import App from './App.jsx'
import { CartProvider } from './store/cart.jsx'
import { CatalogProvider } from './store/catalog.jsx'

if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

// Racine du site sans la barre finale (« /album.github.io » en ligne, « » en local).
const basename = import.meta.env.BASE_URL.replace(/\/$/, '')

// Les anciens liens avec # (#/album/x, #/admin…) mènent à la même page, sans le #.
if (location.hash.startsWith('#/')) {
  history.replaceState(null, '', `${basename}${location.hash.slice(1)}`)
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={basename}>
      <CatalogProvider>
        <CartProvider>
          <App />
        </CartProvider>
      </CatalogProvider>
    </BrowserRouter>
  </StrictMode>,
)
