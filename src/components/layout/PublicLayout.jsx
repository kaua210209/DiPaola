import { Outlet } from 'react-router-dom'
import { SiteProvider, useSite } from '../../context/SiteContext.jsx'
import { CartProvider } from '../../context/CartContext.jsx'
import Header from './Header.jsx'
import Footer from './Footer.jsx'
import CartDrawer from '../CartDrawer.jsx'
import CursorSpotlight from '../effects/CursorSpotlight.jsx'
import BackToTop from '../effects/BackToTop.jsx'

function Content() {
  const { loading, error, settings, reload } = useSite()
  if (loading) return <div role="status" className="grid min-h-svh place-content-center bg-torra text-leite"><p className="title text-2xl">Passando o café…</p></div>
  if (!settings) {
    return (
      <div role="alert" className="grid min-h-svh place-content-center gap-4 px-5 text-center">
        <p className="title text-3xl">Não foi possível carregar o site</p>
        <p className="max-w-md">{error}</p>
        <button onClick={reload} className="btn btn-torra justify-self-center">Tentar novamente</button>
      </div>
    )
  }
  return (
    <>
      <Header />
      <main><Outlet /></main>
      <Footer />
      <CartDrawer />
      <BackToTop />
      <CursorSpotlight />
    </>
  )
}

export default function PublicLayout() {
  return <SiteProvider><CartProvider><Content /></CartProvider></SiteProvider>
}
