import { useEffect, useRef, useState } from 'react'
import { useCart } from '../context/CartContext.jsx'
import { loadSite, useSite } from '../context/SiteContext.jsx'
import CartItems from '../components/CartItems.jsx'
import Field from '../components/Field.jsx'
import SectionLink from '../components/layout/SectionLink.jsx'
import { money } from '../utils/format.js'
import { findChanges } from '../utils/cart.js'
import { digits, validateCheckout } from '../utils/validation.js'
import { buildOrderMessage, whatsappLink } from '../utils/whatsapp.js'

const empty = { name: '', phone: '', fulfillment: 'entrega', street: '', number: '', district: '', city: '', zip: '', complement: '', notes: '' }

export default function Checkout() {
  const cart = useCart()
  const { reload } = useSite()
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)
  const [notice, setNotice] = useState([])
  const [link, setLink] = useState('')
  const lock = useRef(false)

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [])
  // Qualquer alteração invalida a mensagem montada antes
  const signature = cart.items.map((i) => `${i.id}:${i.qty}:${i.price}`).join()
  useEffect(() => setLink(''), [signature, form])

  const bind = (name, max = 120) => ({ name, value: form[name], error: errors[name], maxLength: max, onChange: (e) => { setForm((f) => ({ ...f, [name]: e.target.value })); setErrors((x) => ({ ...x, [name]: undefined })) } })

  async function submit(e) {
    e.preventDefault()
    if (lock.current) return
    const found = validateCheckout(form)
    setErrors(found)
    setNotice([])
    if (Object.keys(found).length) {
      requestAnimationFrame(() => document.querySelector('[aria-invalid="true"]')?.focus())
      return
    }
    lock.current = true
    setSending(true)
    try {
      const fresh = await loadSite() // confere preços e disponibilidade no banco
      const changes = findChanges(cart.items, fresh.products)
      if (changes.length) {
        await reload()
        setNotice([...changes, 'Confira o carrinho e envie novamente.'])
        return
      }
      if (digits(fresh.settings.whatsapp).length < 12) throw new Error('O WhatsApp da loja não está configurado.')
      const url = whatsappLink(fresh.settings.whatsapp, buildOrderMessage(form, cart.items, cart.total))
      setLink(url)
      window.location.assign(url)
    } catch (err) {
      setNotice([err.message])
    } finally {
      lock.current = false
      setSending(false)
    }
  }

  if (cart.items.length === 0) {
    return (
      <section className="grid min-h-[70svh] place-content-center gap-4 px-5 pt-24 text-center">
        <h1 className="title text-4xl">Seu carrinho está vazio</h1>
        <SectionLink to="cafes" className="btn btn-torra justify-self-center">Ver os cafés</SectionLink>
      </section>
    )
  }

  const delivery = form.fulfillment === 'entrega'
  return (
    <section className="mx-auto max-w-6xl px-5 pt-28 pb-20">
      <h1 className="title text-4xl sm:text-5xl">Finalizar pedido</h1>
      <p className="mt-2 max-w-xl text-grao">O pagamento é combinado pelo WhatsApp. O pedido só vale depois que a empresa confirmar.</p>
      <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1.3fr_1fr]">
        <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-6">
          <Field className="sm:col-span-4" label="Nome completo" autoComplete="name" {...bind('name')} />
          <Field className="sm:col-span-2" label="Telefone com DDD" type="tel" autoComplete="tel" inputMode="tel" {...bind('phone', 20)} />
          <fieldset className="sm:col-span-6">
            <legend className="font-medium">Forma de recebimento</legend>
            <div className="mt-1 grid gap-3 sm:grid-cols-2">
              {[['entrega', 'Entrega', 'Receba no endereço informado'], ['retirada', 'Retirada', 'Combine a retirada pelo WhatsApp']].map(([v, title, text]) => (
                <label key={v} className={`cursor-pointer rounded-2xl border-2 p-4 transition hover:border-torra/60 ${form.fulfillment === v ? 'border-torra bg-juta' : 'border-torra/15'}`}>
                  <input type="radio" name="fulfillment" value={v} checked={form.fulfillment === v} onChange={() => { setForm((f) => ({ ...f, fulfillment: v })); setErrors({}) }} className="mr-2 accent-torra" />
                  <strong>{title}</strong>
                  <span className="block text-sm text-grao">{text}</span>
                </label>
              ))}
            </div>
          </fieldset>
          {delivery && (
            <>
              <Field className="sm:col-span-4" label="Rua" autoComplete="address-line1" {...bind('street')} />
              <Field className="sm:col-span-2" label="Número" {...bind('number', 20)} />
              <Field className="sm:col-span-3" label="Bairro" {...bind('district')} />
              <Field className="sm:col-span-3" label="Cidade e estado" autoComplete="address-level2" {...bind('city')} />
              <Field className="sm:col-span-2" label="CEP (opcional)" autoComplete="postal-code" inputMode="numeric" {...bind('zip', 12)} />
              <Field className="sm:col-span-4" label="Complemento ou referência (opcional)" {...bind('complement', 200)} />
            </>
          )}
          <Field className="sm:col-span-6" as="textarea" rows={3} label="Observações (opcional)" {...bind('notes', 500)} />
          {notice.length > 0 && <div role="alert" className="rounded-xl bg-red-100 p-4 text-red-900 sm:col-span-6">{notice.map((n) => <p key={n}>{n}</p>)}</div>}
          <button type="submit" disabled={sending || cart.hasProblem} className="btn btn-ouro sm:col-span-6">{sending ? 'Conferindo o pedido…' : 'Enviar pedido pelo WhatsApp'}</button>
          {link && <p role="status" className="sm:col-span-6">Se o WhatsApp não abriu, <a href={link} target="_blank" rel="noreferrer" className="font-semibold underline">toque aqui para abrir a conversa</a>. Envie a mensagem e aguarde a confirmação.</p>}
        </form>
        <aside aria-label="Resumo do pedido" className="rounded-3xl bg-white/70 p-5 lg:sticky lg:top-24">
          <h2 className="title text-2xl">Seu pedido</h2>
          <CartItems />
          <p className="flex justify-between border-t border-torra/20 pt-4 text-xl"><span>Total</span><strong>{cart.total == null ? 'A confirmar' : money(cart.total)}</strong></p>
          <SectionLink to="cafes" className="btn mt-3 w-full hover:bg-juta">Continuar comprando</SectionLink>
        </aside>
      </div>
    </section>
  )
}
