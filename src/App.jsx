import { lazy, Suspense, useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Nav from './components/Nav.jsx'
import Footer from './components/Footer.jsx'
import CartDrawer from './components/CartDrawer.jsx'
import Home from './pages/Home.jsx'
import AlbumPage from './pages/AlbumPage.jsx'
import Checkout from './pages/Checkout.jsx'
import Contact from './pages/Contact.jsx'
import Terms from './pages/Terms.jsx'

// Panel admin : chargé à part, seulement quand on ouvre /admin.
const AdminApp = lazy(() => import('./admin/AdminApp.jsx'))

function ScrollReset() {
  const { pathname, state } = useLocation()
  useEffect(() => {
    if (!state?.scrollTo) window.scrollTo(0, 0)
  }, [pathname]) // eslint-disable-line
  return null
}

export default function App() {
  const { pathname } = useLocation()
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return (
      <Suspense fallback={null}>
        <AdminApp />
      </Suspense>
    )
  }
  return (
    <>
      <ScrollReset />
      <Nav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/album/:id" element={<AlbumPage />} />
        <Route path="/commande" element={<Checkout />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/conditions-generales" element={<Terms />} />
        <Route path="*" element={<AlbumPage />} />
      </Routes>
      <Footer />
      <CartDrawer />
    </>
  )
}
