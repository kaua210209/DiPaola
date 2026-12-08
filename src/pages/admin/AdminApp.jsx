import { useCallback, useEffect, useState } from 'react'
import { Link, NavLink, Route, Routes } from 'react-router-dom'
import { supabase } from '../../lib/supabase.js'
import { checkIsAdmin, signOut } from '../../services/auth.js'
import Login from './Login.jsx'
import Products from './Products.jsx'
import Categories from './Categories.jsx'
import Content from './Content.jsx'
import Orders from './Orders.jsx'

function useAdminSession() {
  const [session, setSession] = useState(undefined)
  const [admin, setAdmin] = useState({ status: 'checking', error: '' })
  useEffect(() => {
    if (!supabase) return setSession(null)
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])
  const userId = session?.user?.id
  const check = useCallback(() => {
    if (!userId) return
    setAdmin({ status: 'checking', error: '' })
    checkIsAdmin()
      .then((ok) => setAdmin({ status: ok ? 'yes' : 'no', error: '' }))
      .catch((e) => setAdmin({ status: 'error', error: e.message }))
  }, [userId])
  useEffect(check, [check])
  return { session, admin, check }
}

const tabs = [['/admin', 'Produtos'], ['/admin/categorias', 'Categorias'], ['/admin/conteudo', 'Conteúdo do site'], ['/admin/pedidos', 'Pedidos']]

export default function AdminApp() {
  const { session, admin, check } = useAdminSession()
  const center = 'grid min-h-svh place-content-center gap-4 px-5 text-center'

  if (session === undefined) return <p role="status" className={center}>Carregando…</p>
  if (!session) return <Login />
  if (admin.status === 'checking') return <p role="status" className={center}>Verificando permissão…</p>
  if (admin.status !== 'yes') {
    return (
      <div className={center}>
        <p role="alert" className="title text-2xl">{admin.status === 'no' ? 'Este usuário não é administrador.' : admin.error}</p>
        {admin.status === 'error' && <button onClick={check} className="btn btn-torra">Tentar novamente</button>}
        <button onClick={signOut} className="btn btn-ouro">Sair</button>
      </div>
    )
  }
  return (
    <div className="min-h-svh">
      <header className="sticky top-0 z-20 bg-torra text-leite">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <p className="title text-xl">Painel Di Paola</p>
          <div className="flex items-center gap-4">
            <Link to="/" className="underline hover:text-ouro">Ver site</Link>
            <button onClick={signOut} className="btn btn-ouro px-4 py-1.5">Sair</button>
          </div>
        </div>
        <nav aria-label="Painel" className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-2 pb-2">
          {tabs.map(([to, label]) => <NavLink key={to} to={to} end className={({ isActive }) => `rounded-full px-4 py-2 whitespace-nowrap transition ${isActive ? 'bg-leite text-torra' : 'hover:bg-white/10'}`}>{label}</NavLink>)}
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <Routes>
          <Route index element={<Products />} />
          <Route path="categorias" element={<Categories />} />
          <Route path="conteudo" element={<Content />} />
          <Route path="pedidos" element={<Orders />} />
          <Route path="*" element={<p>Página não encontrada.</p>} />
        </Routes>
      </main>
    </div>
  )
}
