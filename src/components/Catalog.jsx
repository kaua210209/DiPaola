import { useState } from 'react'
import { useSite } from '../context/SiteContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import Reveal from './effects/Reveal.jsx'
import { money } from '../utils/format.js'
import { canBuy, unavailableLabel } from '../utils/cart.js'

function ProductCard({ product: p }) {
  const cart = useCart()
  const images = [p.main_image, ...(p.extra_images || [])].filter(Boolean)
  const [n, setN] = useState(0)
  const image = images[n] || images[0]
  const ok = canBuy(p)
  return (
    <article id={`produto-${p.id}`} className="card-zoom flex h-full scroll-mt-40 flex-col rounded-t-[10rem] rounded-b-3xl px-6 pb-6 text-center" style={{ background: `color-mix(in oklab, ${p.color} 14%, #fffaf2)` }}>
      <div className="-mt-14 flex h-80 items-center justify-center">
        {image && <img src={image} alt={`${p.name}${n ? `, foto ${n + 1}` : ''}`} loading="lazy" className="max-h-full max-w-full object-contain drop-shadow-[0_24px_18px_rgba(58,31,18,.35)]" />}
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex justify-center gap-2">
          {images.map((src, i) => (
            <button key={src} onClick={() => setN(i)} aria-label={`Ver foto ${i + 1} de ${p.name}`} aria-pressed={i === n} className={`size-12 cursor-pointer overflow-hidden rounded-lg border-2 bg-white/60 ${i === n ? 'border-torra' : 'border-transparent'}`}>
              <img src={src} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
      {p.category?.name && <p className="mt-5 text-sm text-grao">{p.category.name}</p>}
      <h3 className="title mt-1 text-2xl" style={{ color: p.color }}>{p.name}</h3>
      <p className="mt-2 flex-1 text-grao">{p.description}</p>
      <div className="mt-5 flex items-baseline justify-between border-t border-torra/15 pt-4">
        <span>{p.weight}</span>
        <strong className="text-lg">{money(p.price)}</strong>
      </div>
      <button disabled={!ok} onClick={() => cart.add(p)} className="btn btn-torra mt-4 w-full">{ok ? 'Adicionar ao carrinho' : unavailableLabel(p)}</button>
    </article>
  )
}

export default function Catalog() {
  const { products, settings } = useSite()
  return (
    <section id="cafes" className="mx-auto max-w-6xl px-5 py-20 sm:py-28">
      <Reveal>
        <h2 className="title text-4xl sm:text-5xl">{settings.catalogTitle}</h2>
        <p className="mt-3 max-w-lg text-lg text-grao">{settings.catalogText}</p>
      </Reveal>
      {products.length === 0 && <p className="mt-10 text-lg">Nenhum produto disponível no momento.</p>}
      <ul className="mt-24 grid gap-x-6 gap-y-24 md:grid-cols-2 lg:grid-cols-3">
        {products.map((p, i) => <Reveal as="li" key={p.id} delay={(i % 3) * 120}><ProductCard product={p} /></Reveal>)}
      </ul>
    </section>
  )
}
