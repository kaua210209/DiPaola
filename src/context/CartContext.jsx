import { createContext, useContext, useEffect, useState } from 'react'
import { useSite } from './SiteContext.jsx'
import { canBuy, cartTotal, clampQty } from '../utils/cart.js'

const KEY = 'dipaola:carrinho'
const CartContext = createContext(null)
export const useCart = () => useContext(CartContext)

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) || {}
    return Object.fromEntries(Object.entries(saved).filter(([, q]) => Number.isInteger(q) && q >= 1 && q <= 99))
  } catch { return {} }
}

export function CartProvider({ children }) {
  const { products } = useSite()
  const [qty, setQty] = useState(load)
  const [open, setOpen] = useState(false)

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(qty)) } catch { /* sem armazenamento */ } }, [qty])
  useEffect(() => {
    const sync = (e) => e.key === KEY && setQty(load())
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  // Só ids e quantidades são salvos: nome e preço sempre vêm do banco
  const items = products.filter((p) => qty[p.id]).map((p) => ({ ...p, qty: qty[p.id], ok: canBuy(p) }))
  const value = {
    items, open, setOpen,
    count: items.reduce((s, i) => s + i.qty, 0),
    total: cartTotal(items),
    hasProblem: items.some((i) => !i.ok),
    add(product) {
      if (!canBuy(product)) return
      setQty((c) => ({ ...c, [product.id]: clampQty((c[product.id] || 0) + 1) }))
      setOpen(true)
    },
    set: (id, q) => setQty((c) => ({ ...c, [id]: clampQty(q) })),
    remove: (id) => setQty(({ [id]: _, ...rest }) => rest),
  }
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
