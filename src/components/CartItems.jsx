import { useCart } from '../context/CartContext.jsx'
import { money } from '../utils/format.js'
import { unavailableLabel } from '../utils/cart.js'

const step = 'grid size-9 cursor-pointer place-items-center rounded-full border border-torra/25 transition hover:bg-juta disabled:cursor-default disabled:opacity-30'

export default function CartItems() {
  const cart = useCart()
  return (
    <ul className="divide-y divide-torra/10">
      {cart.items.map((i) => (
        <li key={i.id} className="flex gap-4 py-4">
          {i.main_image && <img src={i.main_image} alt="" className="h-24 w-16 object-contain" />}
          <div className="flex-1">
            <p className="font-semibold">{i.name}</p>
            <p className="text-sm text-grao">{money(i.price)}</p>
            {i.price != null && <p className="text-sm">Subtotal: {money(Math.round(i.price * 100) * i.qty / 100)}</p>}
            {!i.ok && <p className="text-sm font-semibold text-red-800">{unavailableLabel(i)}</p>}
            <div className="mt-2 flex items-center gap-3">
              <button className={step} disabled={i.qty <= 1} onClick={() => cart.set(i.id, i.qty - 1)} aria-label={`Diminuir ${i.name}`}>−</button>
              <span aria-live="polite" className="w-6 text-center">{i.qty}</span>
              <button className={step} disabled={i.qty >= 99} onClick={() => cart.set(i.id, i.qty + 1)} aria-label={`Aumentar ${i.name}`}>+</button>
              <button onClick={() => cart.remove(i.id)} className="ml-auto cursor-pointer text-sm underline hover:text-red-800">Remover</button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}
