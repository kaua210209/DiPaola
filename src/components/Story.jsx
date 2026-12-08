import { useSite } from '../context/SiteContext.jsx'
import Hills from './Hills.jsx'
import Reveal from './effects/Reveal.jsx'
import { whatsappLink } from '../utils/whatsapp.js'

export default function Story() {
  const { settings: s } = useSite()
  return (
    <section id="historia" className="relative overflow-hidden bg-juta pt-20 sm:pt-28">
      <Reveal className="mx-auto grid max-w-6xl gap-10 px-5 md:grid-cols-[1.3fr_1fr]">
        <h2 className="title text-4xl sm:text-6xl">{s.storyTitle}</h2>
        <div className="text-lg text-grao">
          <p className="whitespace-pre-line">{s.storyText}</p>
          <a href={whatsappLink(s.whatsapp, 'Olá! Gostaria de saber mais sobre o Café Di Paola.')} target="_blank" rel="noreferrer" className="btn btn-torra mt-6">Conversar no WhatsApp</a>
        </div>
        {s.storyImage && <img src={s.storyImage} alt="Café Di Paola" loading="lazy" className="max-h-[32rem] w-full rounded-3xl object-cover md:col-span-2" />}
      </Reveal>
      <Hills className="mt-12 h-40 sm:h-56" colors={['#6b3a20', '#1b0e09']} />
    </section>
  )
}
