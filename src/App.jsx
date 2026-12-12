import { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Nav from './components/Nav.jsx'
import Footer from './components/Footer.jsx'
import CartDrawer from './components/CartDrawer.jsx'
import Home from './pages/Home.jsx'
import AlbumPage from './pages/AlbumPage.jsx'

function ScrollReset() {
  const { pathname, state } = useLocation()
  useEffect(() => {
    if (!state?.scrollTo) window.scrollTo(0, 0)
  }, [pathname]) // eslint-disable-line
  return null
}

export default function App() {
  return (
    <>
      <ScrollReset />
      <Nav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/album/:id" element={<AlbumPage />} />
        <Route path="*" element={<AlbumPage />} />
      </Routes>
      <Footer />
      <CartDrawer />
    </>
  )
}
