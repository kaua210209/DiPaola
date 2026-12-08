import { Link } from 'react-router-dom'

// Leva até uma seção da página inicial a partir de qualquer rota
export default function SectionLink({ to, onClick, ...props }) {
  return <Link to="/" state={{ section: to, at: Date.now() }} onClick={onClick} {...props} />
}
