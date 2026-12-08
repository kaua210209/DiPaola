import { Link } from 'react-router-dom'
import { useSite } from '../../context/SiteContext.jsx'
import { whatsappLink } from '../../utils/whatsapp.js'

export const formatPhone = (v) => String(v).replace(/^55(\d{2})(\d{4,5})(\d{4})$/, '+55 $1 $2-$3')

export default function Footer() {
  const { settings: s } = useSite()
  if (!s) return null
  return (
    <footer className="space-y-1 bg-torra px-5 py-12 text-center text-juta">
      <p className="title text-2xl text-leite">Café Di Paola</p>
      <p>Pedidos pelo WhatsApp: <a className="underline hover:text-ouro" href={whatsappLink(s.whatsapp, 'Olá!')} target="_blank" rel="noreferrer">{formatPhone(s.whatsapp)}</a></p>
      {s.instagram && <p><a className="underline hover:text-ouro" href={`https://instagram.com/${encodeURIComponent(s.instagram.replace('@', ''))}`} target="_blank" rel="noreferrer">@{s.instagram.replace('@', '')}</a></p>}
      {s.email && <p><a className="underline hover:text-ouro" href={`mailto:${s.email}`}>{s.email}</a></p>}
      {s.address && <p>{s.address}</p>}
      {s.commercialInfo && <p className="mx-auto max-w-lg whitespace-pre-line pt-3">{s.commercialInfo}</p>}
      <p className="pt-3 text-sm">O pedido só é confirmado após a resposta da empresa.</p>
      <p className="pt-4"><Link to="/admin" className="btn border border-leite/30 px-5 py-2 text-sm hover:bg-white/10">Área administrativa</Link></p>
    </footer>
  )
}
