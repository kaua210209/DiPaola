import { money } from './format.js'
import { clean, digits } from './validation.js'

export const whatsappLink = (phone, text) => `https://wa.me/${digits(phone)}?text=${encodeURIComponent(text)}`

export function formatAddress(f) {
  return [`${clean(f.street)}, ${clean(f.number)}`, clean(f.district), clean(f.city), f.zip && `CEP ${clean(f.zip, 12)}`].filter(Boolean).join(' - ')
}

export function buildOrderMessage(form, items, total) {
  const delivery = form.fulfillment === 'entrega'
  return [
    'Olá! Gostaria de realizar um pedido no Café Di Paola.', '',
    `Cliente: ${clean(form.name, 120)}`,
    `Telefone: ${clean(form.phone, 20)}`, '',
    'Produtos:',
    ...items.map((i) => `- ${i.name}${i.weight ? ` (${i.weight})` : ''} — ${i.qty} x ${money(i.price)} = ${i.price == null ? 'a confirmar' : money(Math.round(i.price * 100) * i.qty / 100)}`),
    '', `Total: ${total == null ? 'a confirmar' : money(total)}`, '',
    `Recebimento: ${delivery ? 'Entrega' : 'Retirada (combinar pelo WhatsApp)'}`,
    ...(delivery ? ['', `Endereço: ${formatAddress(form)}`] : []),
    ...(clean(form.complement) ? [`Complemento/referência: ${clean(form.complement)}`] : []),
    '', `Observações: ${clean(form.notes, 500) || 'nenhuma'}`, '',
    'Gostaria de confirmar meu pedido e combinar o pagamento.',
  ].join('\n')
}
