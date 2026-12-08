import { useState } from 'react'
import Reveal from './effects/Reveal.jsx'
import { useSite } from '../context/SiteContext.jsx'
import fine from '../assets/moagem-fina.webp'
import medium from '../assets/moagem-media.webp'
import coarse from '../assets/moagem-grossa.webp'

const grinds = [
  { name: 'Fina', setting: 'grindFineImage', image: fine, methods: ['Espresso'] },
  { name: 'Média', setting: 'grindMediumImage', image: medium, methods: ['Cafeteira', 'Moka', 'Chemex', 'Filtro de papel'] },
  { name: 'Grossa', setting: 'grindCoarseImage', image: coarse, methods: ['Prensa francesa'] },
]

export default function GrindGuide() {
  const [i, setI] = useState(1)
  const g = grinds[i]
  const { settings } = useSite()
  return (
    <section id="moagem" className="mx-auto max-w-6xl px-5 py-20 sm:py-28">
      <Reveal>
      <h2 className="title text-4xl sm:text-5xl">O mesmo café, sabores diferentes</h2>
      <p className="mt-3 max-w-lg text-lg text-grao">Toque na moagem para ver a textura e o preparo indicado.</p>
      <div className="mt-10 grid items-center gap-8 md:grid-cols-2">
        <img key={g.name} src={settings[g.setting] || g.image} alt={`Café com moagem ${g.name.toLowerCase()}`} className="a-text mx-auto aspect-[9/7] w-full max-w-lg object-contain" />
        <div>
          <div role="group" aria-label="Moagem" className="flex flex-wrap gap-2">
            {grinds.map((x, n) => <button key={x.name} aria-pressed={n === i} onClick={() => setI(n)} className={`btn border-2 border-torra ${n === i ? 'bg-torra text-leite' : 'hover:bg-juta'}`}>{x.name}</button>)}
          </div>
          <ul aria-live="polite" className="mt-8 divide-y divide-torra/15 border-y border-torra/15">
            {g.methods.map((m) => <li key={m} className="title py-4 text-3xl">{m}</li>)}
          </ul>
        </div>
      </div>
      </Reveal>
    </section>
  )
}
