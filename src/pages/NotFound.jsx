import SectionLink from '../components/layout/SectionLink.jsx'

export default function NotFound() {
  return (
    <section className="grid min-h-[70svh] place-content-center gap-4 px-5 pt-24 text-center">
      <h1 className="title text-4xl">Página não encontrada</h1>
      <SectionLink to="inicio" className="btn btn-torra justify-self-center">Voltar ao início</SectionLink>
    </section>
  )
}
