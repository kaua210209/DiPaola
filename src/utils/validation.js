// Remove caracteres de controle e espaços repetidos
export const clean = (v, max = 200) => String(v ?? '').replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '').replace(/[ \t]+/g, ' ').trim().slice(0, max)
export const digits = (v) => String(v ?? '').replace(/\D/g, '')

export function validateCheckout(f) {
  const e = {}
  if (clean(f.name).split(' ').length < 2) e.name = 'Informe nome e sobrenome.'
  const phone = digits(f.phone)
  if (phone.length < 10 || phone.length > 13) e.phone = 'Informe o telefone com DDD.'
  if (!['entrega', 'retirada'].includes(f.fulfillment)) e.fulfillment = 'Escolha entrega ou retirada.'
  if (f.fulfillment === 'entrega') {
    if (!clean(f.street)) e.street = 'Informe a rua.'
    if (!clean(f.number)) e.number = 'Informe o número ou "s/n".'
    if (!clean(f.district)) e.district = 'Informe o bairro.'
    if (!clean(f.city)) e.city = 'Informe a cidade e o estado.'
  }
  return e
}

// Aceita "39,90" ou "39.90"; vazio = sem preço
export function parsePrice(v) {
  const s = String(v ?? '').trim()
  if (!s) return null
  const n = Number(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s)
  return Number.isFinite(n) && n > 0 && n < 100000 ? Math.round(n * 100) / 100 : NaN
}

export function validateProduct(f) {
  const e = {}
  if (clean(f.name).length < 2) e.name = 'Informe o nome do produto.'
  if (Number.isNaN(parsePrice(f.price))) e.price = 'Preço inválido. Exemplo: 39,90'
  if (f.highlight_time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(f.highlight_time)) e.highlight_time = 'Use o formato 08:00.'
  return e
}

export function validateImage(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return 'Envie uma imagem JPG, PNG ou WebP.'
  if (file.size > 5 * 1024 * 1024) return 'A imagem deve ter no máximo 5 MB.'
  return ''
}
