import SectionLink from '../components/layout/SectionLink.jsx'

// Aparece só na prévia em arquivo, que não tem Supabase
export default function AdminDemo() {
  return (
    <section className="grid min-h-[70svh] place-content-center gap-4 px-5 pt-24 text-center">
      <h1 className="title text-4xl">Área administrativa</h1>
      <p className="max-w-md">Nesta prévia não há login. O painel funciona no projeto completo, depois de configurar o Supabase.</p>
      <SectionLink to="inicio" className="btn btn-torra justify-self-center">Voltar ao início</SectionLink>
    </section>
  )
}
