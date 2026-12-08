import { isDemo } from '../lib/supabase.js'

// Na prévia ainda não há preços, então o carrinho aceita produtos sem preço
export const canBuy = (p) => Boolean(p && p.active && p.available && (p.price > 0 || isDemo))
export const clampQty = (q) => Math.min(99, Math.max(1, Math.trunc(q) || 1))
export const cartTotal = (items) =>
  items.some((i) => i.price == null) ? null : items.reduce((s, i) => s + Math.round(i.price * 100) * i.qty, 0) / 100

export function unavailableLabel(p) {
  if (!p.available) return 'Indisponível no momento'
  if (p.price == null) return 'Preço em breve'
  return 'Indisponível'
}

// Compara o carrinho exibido com os dados recém-buscados no banco
export function findChanges(items, fresh) {
  const changes = []
  for (const item of items) {
    const now = fresh.find((p) => p.id === item.id)
    if (!canBuy(now)) changes.push(`${item.name} não está mais disponível.`)
    else if (now.price !== item.price) changes.push(`O preço de ${item.name} mudou.`)
  }
  return changes
}
