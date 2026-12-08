export const money = (v) => (v == null ? 'Preço em breve' : v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }))
export const dateTime = (v) => new Date(v).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
