import { useState } from 'react'
import { useSite } from '../context/SiteContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import Reveal from './effects/Reveal.jsx'
import { canBuy, unavailableLabel } from '../utils/cart.js'

// Posição no arco do sol conforme o horário (5h às 21h)
function sunAt(time) {
  const [h, m] = time.split(':').map(Number)
  const t = Math.min(1, Math.max(0, (h + m / 60 - 5) / 16))
  return [8 + 84 * t, 76 - Math.sin(t * Math.PI) * 62]
}

export default function Moments() {
  const { products } = useSite()
  const cart = useCart()
  const list = products.filter((p) => p.highlight_time).sort((a, b) => a.highlight_time.localeCompare(b.highlight_time))
  const [i, setI] = useState(0)
  const p = list[Math.min(i, list.length - 1)]
  if (!p) return null
  const [x, y] = sunAt(p.highlight_time)
  const hour = Number(p.highlight_time.slice(0, 2))
  const night = hour >= 18 || hour < 5
  return (
    <section id="momentos" className="relative overflow-hidden py-20 text-leite transition-colors duration-700 sm:py-28" style={{ background: night ? '#1a1830' : hour >= 12 ? '#6e1d14' : '#7a431c' }}>
      <Reveal className="mx-auto grid max-w-6xl items-center gap-10 px-5 md:grid-cols-2">
        <div>
          <h2 className="title text-4xl sm:text-5xl">Que horas é o seu café?</h2>
          <div role="group" aria-label="Escolha o horário" className="mt-8 inline-flex flex-wrap rounded-3xl bg-black/25 p-1">
            {list.map((item, n) => (
              <button key={item.id} aria-pressed={item.id === p.id} onClick={() => setI(n)} className={`cursor-pointer rounded-full px-5 py-2 font-semibold transition ${item.id === p.id ? 'bg-leite text-torra' : 'hover:bg-white/15'}`}>{item.highlight_time}</button>
            ))}
          </div>
          <div aria-live="polite" className="mt-8 min-h-48">
            <p className="text-juta">{p.highlight_label}</p>
            <h3 className="title mt-1 text-3xl">{p.name}</h3>
            <p className="mt-3 max-w-md text-lg text-juta">{p.description}</p>
          </div>
          <button disabled={!canBuy(p)} onClick={() => cart.add(p)} className="btn btn-ouro">{canBuy(p) ? 'Adicionar ao carrinho' : unavailableLabel(p)}</button>
        </div>
        <div className="relative flex h-[26rem] items-end justify-center">
          <svg aria-hidden="true" viewBox="0 0 100 80" className="absolute inset-0 size-full">
            <path d="M8 76C14 -6 86 -6 92 76" fill="none" stroke="#f7eee1" strokeOpacity=".35" strokeDasharray="1 2" strokeWidth=".5" />
            <circle r="7" fill={night ? '#e8e4d8' : '#f2b544'} className="transition-all duration-700" style={{ transform: `translate(${x}px, ${y}px)` }} />
          </svg>
          {p.main_image && <img key={p.id} src={p.main_image} alt={p.name} className="a-text relative h-80 object-contain drop-shadow-2xl" />}
        </div>
      </Reveal>
    </section>
  )
}
