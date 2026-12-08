import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import SectionLink from './layout/SectionLink.jsx'
import CartItems from './CartItems.jsx'
import { money } from '../utils/format.js'

export default function CartDrawer() {
  const cart = useCart()
  const navigate = useNavigate()
  const ref = useRef(null)
  const close = () => cart.setOpen(false)
  useEffect(() => {
    const d = ref.current
    if (cart.open && !d.open) d.showModal()
    if (!cart.open && d.open) d.close()
  }, [cart.open])

  return (
    <dialog ref={ref} onClose={close} onClick={(e) => e.target === ref.current && close()} aria-label="Carrinho"
      className="a-drawer m-0 ml-auto h-dvh max-h-none w-full max-w-md bg-leite p-0 text-torra backdrop:bg-torra/60">
      <div className="flex h-full flex-col p-5">
        <div className="flex items-center justify-between">
          <h2 className="title text-3xl">Seu carrinho</h2>
          <button onClick={close} className="btn px-4 py-2 hover:bg-juta">Fechar</button>
        </div>
        {cart.items.length === 0 ? (
          <div className="grid flex-1 place-content-center text-center">
            <p className="text-lg">Nenhum café no carrinho ainda.</p>
            <SectionLink to="cafes" onClick={close} className="btn btn-torra mt-4">Ver os cafés</SectionLink>
          </div>
        ) : (
          <>
            <div className="mt-4 flex-1 overflow-y-auto"><CartItems /></div>
            <div className="flex justify-between border-t border-torra/20 py-4 text-lg">
              <span>Total</span><strong>{cart.total == null ? 'A confirmar' : money(cart.total)}</strong>
            </div>
            {cart.hasProblem && <p role="alert" className="mb-3 text-sm text-red-800">Remova os itens indisponíveis para continuar.</p>}
            <button disabled={cart.hasProblem} onClick={() => { close(); navigate('/finalizar') }} className="btn btn-ouro">Finalizar pedido</button>
            <SectionLink to="cafes" onClick={close} className="btn mt-2 hover:bg-juta">Continuar comprando</SectionLink>
          </>
        )}
      </div>
    </dialog>
  )
}
