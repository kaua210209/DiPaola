import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import PublicLayout from './components/layout/PublicLayout.jsx'
import Home from './pages/Home.jsx'
import Checkout from './pages/Checkout.jsx'
import NotFound from './pages/NotFound.jsx'
import AdminDemo from './pages/AdminDemo.jsx'
import { isDemo } from './lib/supabase.js'

const AdminApp = lazy(() => import('./pages/admin/AdminApp.jsx'))

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="finalizar" element={<Checkout />} />
        {isDemo && <Route path="admin" element={<AdminDemo />} />}
        <Route path="*" element={<NotFound />} />
      </Route>
      {!isDemo && <Route path="admin/*" element={<Suspense fallback={<p className="p-8">Carregando painel…</p>}><AdminApp /></Suspense>} />}
    </Routes>
  )
}
