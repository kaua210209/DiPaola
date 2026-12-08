import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useSite } from '../../context/SiteContext.jsx'
import { useCart } from '../../context/CartContext.jsx'
import SectionLink from './SectionLink.jsx'

const links = [['momentos', 'Qual é o seu?'], ['moagem', 'Moagem'], ['historia', 'Nossa história']]

export default function Header() {
  const { settings, products } = useSite()
  const cart = useCart()
  const { pathname, key } = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [menu, setMenu] = useState('') // '', 'cafes' ou 'mobile'
  const ref = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => { setMenu('') }, [key])
  useEffect(() => {
    const close = (e) => { if (e.type === 'keydown' ? e.key === 'Escape' : !ref.current.contains(e.target)) setMenu('') }
    document.addEventListener('keydown', close)
    document.addEventListener('pointerdown', close)
    return () => { document.removeEventListener('keydown', close); document.removeEventListener('pointerdown', close) }
  }, [])

  const solid = scrolled || pathname !== '/' || menu
  const item = 'nav-link py-2'
  const drop = 'block rounded-xl px-4 py-3 transition hover:bg-juta hover:pl-5'
  const productLinks = (
    <>
      <SectionLink to="cafes" className={`${drop} font-semibold`}>Todos os cafés</SectionLink>
      {products.map((p) => (
        <SectionLink key={p.id} to={`produto-${p.id}`} className={`${drop} flex items-center gap-3`}>
          <span aria-hidden="true" className="size-3 shrink-0 rounded-full" style={{ background: p.color }} />{p.name}
        </SectionLink>
      ))}
    </>
  )

  return (
    <header ref={ref} className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${solid ? 'bg-torra/95 shadow-lg backdrop-blur' : ''}`}>
      <div className={`mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 text-leite transition-all duration-300 ${scrolled ? 'h-16' : 'h-20'}`}>
        <SectionLink to="inicio" className="rounded-2xl bg-leite px-3 py-1.5 transition hover:scale-105">
          {settings?.logoImage ? <img src={settings.logoImage} alt="Café Di Paola" className={`transition-all ${scrolled ? 'h-9' : 'h-11'}`} /> : <span className="title block text-xl text-torra">Di Paola</span>}
        </SectionLink>

        <nav aria-label="Principal" className="hidden items-center gap-8 font-medium md:flex">
          <div className="relative">
            <button aria-expanded={menu === 'cafes'} onClick={() => setMenu(menu === 'cafes' ? '' : 'cafes')} className={`${item} flex cursor-pointer items-center gap-1`}>
              Cafés
              <svg viewBox="0 0 12 12" className={`size-3 transition ${menu === 'cafes' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 4l4 4 4-4" /></svg>
            </button>
            {menu === 'cafes' && <div className="a-drop absolute top-full left-0 mt-2 w-72 rounded-2xl bg-leite p-2 text-torra shadow-2xl">{productLinks}</div>}
          </div>
          {links.map(([id, label]) => <SectionLink key={id} to={id} className={item}>{label}</SectionLink>)}
        </nav>

        <div className="flex items-center gap-2">
          <button onClick={() => cart.setOpen(true)} className="btn btn-ouro px-5 py-2">Carrinho ({cart.count})</button>
          <button aria-label="Abrir menu" aria-expanded={menu === 'mobile'} onClick={() => setMenu(menu === 'mobile' ? '' : 'mobile')} className="grid size-11 cursor-pointer place-items-center rounded-full border border-leite/40 md:hidden">
            <svg viewBox="0 0 20 20" className="size-5" stroke="currentColor" strokeWidth="2"><path d={menu === 'mobile' ? 'M4 4l12 12M16 4L4 16' : 'M3 5h14M3 10h14M3 15h14'} /></svg>
          </button>
        </div>
      </div>
      {menu === 'mobile' && (
        <nav aria-label="Menu" className="a-drop mx-3 max-h-[75dvh] overflow-y-auto rounded-2xl bg-leite p-2 text-torra shadow-2xl md:hidden">
          {productLinks}
          <hr className="my-1 border-torra/10" />
          {links.map(([id, label]) => <SectionLink key={id} to={id} className={drop}>{label}</SectionLink>)}
        </nav>
      )}
    </header>
  )
}
