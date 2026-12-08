import { useEffect, useRef } from 'react'
import videoMp4 from '../assets/coado.mp4'
import videoWebm from '../assets/coado.webm'
import poster from '../assets/coado.jpg'
import darkMp4 from '../assets/xicara-tradicional.mp4'
import darkWebm from '../assets/xicara-tradicional.webm'
import darkPoster from '../assets/xicara-tradicional.jpg'
import specialMp4 from '../assets/xicara-especial.mp4'
import specialWebm from '../assets/xicara-especial.webm'
import specialPoster from '../assets/xicara-especial.jpg'
import Hills from '../components/Hills.jsx'
import { useSite } from '../context/SiteContext.jsx'
import SectionLink from '../components/layout/SectionLink.jsx'

const delay = (s) => ({ '--d': `${s}s` })

function Copy({ title, text, cta, to }) {
  return (
    <div className="relative z-20 max-w-xl text-center lg:text-left">
      <h2 className="title a-text text-[2.1rem] sm:text-5xl lg:text-6xl" style={delay(0.1)}>{title}</h2>
      <p className="a-text mx-auto mt-4 max-w-md text-base text-juta sm:text-lg lg:mx-0" style={delay(0.3)}>{text}</p>
      <span className="a-text mt-6 block" style={delay(0.5)}><SectionLink to={to} className="btn btn-ouro">{cta}</SectionLink></span>
    </div>
  )
}

function Frame({ bg, backdrop, children }) {
  return (
    <div className="absolute inset-0 overflow-hidden text-leite" style={{ background: bg }}>
      {backdrop}
      <div className="relative mx-auto flex h-full max-w-6xl flex-col items-center justify-between gap-4 px-5 pt-24 pb-20 lg:flex-row lg:pt-20">
        {children}
      </div>
    </div>
  )
}

function Beans() {
  return Array.from({ length: 14 }, (_, i) => (
    <svg key={i} aria-hidden="true" viewBox="0 0 20 26" className="a-bean absolute top-0"
      style={{ left: `${(i * 37 + 5) % 100}%`, width: 10 + (i % 4) * 5, opacity: 0.25 + (i % 3) * 0.15,
        animationDuration: `${9 + (i % 5) * 2}s`, animationDelay: `-${i * 1.3}s` }}>
      <ellipse cx="10" cy="13" rx="9" ry="12" fill="#8a4f2a" />
      <path d="M11 2C5 9 15 17 9 24" stroke="#2a140c" strokeWidth="2" fill="none" />
    </svg>
  ))
}

function Origin() {
  const { products, settings } = useSite()
  const shown = products.filter((p) => p.main_image).slice(0, 3)
  // a ordem coloca o primeiro produto no centro
  const packs = shown.length === 3 ? [shown[2], shown[0], shown[1]] : shown
  const looks = [['-9deg', 0.35, 'w-[31%] translate-x-[8%]'], ['0deg', 0.15, 'z-10 w-[40%]'], ['9deg', 0.55, 'w-[31%] -translate-x-[8%]']]
  return (
    <Frame bg="radial-gradient(90% 70% at 70% 40%, #6b3318 0%, #1b0e09 70%)"
      backdrop={<><Beans /><Hills moving className="absolute inset-x-0 bottom-0 h-40 sm:h-56" /></>}>
      <Copy title={settings.heroOriginTitle} text={settings.heroOriginText} cta="Ver os cafés" to="cafes" />
      <div className="relative z-10 flex min-h-0 w-full max-w-xl flex-1 items-center justify-center lg:h-full">
        <div aria-hidden="true" className="a-sun absolute aspect-square h-[85%] max-w-full rounded-full bg-linear-to-b from-ouro to-ouro/0" />
        {packs.map((p, i) => {
          const [r, d, cls] = looks[packs.length === 3 ? i : 1]
          return <img key={p.id} src={p.main_image} alt={p.name} className={`a-rise relative max-h-full min-w-0 object-contain drop-shadow-2xl ${cls}`} style={{ '--r': r, '--d': `${d}s` }} />
        })}
      </div>
    </Frame>
  )
}

function Moments() {
  const { products: all, settings } = useSite()
  const products = all.filter((p) => p.highlight_time && p.main_image).sort((a, b) => a.highlight_time.localeCompare(b.highlight_time)).slice(0, 3)
  const skies = ['linear-gradient(#a8651f,#5c2a12)', 'linear-gradient(#b8452a,#4a160f)', 'linear-gradient(#1d2344,#120a14)']
  return (
    <Frame bg="#1b0e09" backdrop={<>
      {products.map((p, i) => <div key={p.id} aria-hidden="true" className={`a-day absolute inset-0 ${i === 0 ? 'a-first' : ''}`} style={{ background: skies[i], '--d': `${i * 3}s` }} />)}
      <Hills className="absolute inset-x-0 bottom-0 h-32 sm:h-48" colors={['#3a1c10', '#1b0e09']} />
    </>}>
      <Copy title={settings.heroMomentsTitle} text={settings.heroMomentsText} cta="Escolher o meu" to="momentos" />
      <div className="relative z-10 min-h-0 w-full max-w-md flex-1 lg:h-full">
        {products.map((p, i) => (
          <figure key={p.id} className={`a-day absolute inset-0 flex flex-col items-center justify-center ${i === 0 ? 'a-first' : ''}`} style={delay(i * 3)}>
            <figcaption className="title text-5xl sm:text-7xl">{p.highlight_time}</figcaption>
            <img src={p.main_image} alt={p.name} className="mt-2 min-h-0 flex-1 object-contain drop-shadow-2xl lg:max-h-[70%]" />
          </figure>
        ))}
      </div>
    </Frame>
  )
}

// Vídeo em ciclo que acompanha o botão de pausa do carrossel
function Loop({ mp4, webm, cover, label, paused, ...props }) {
  const video = useRef(null)
  useEffect(() => {
    if (paused) video.current.pause()
    else video.current.play().catch(() => {}) // se o navegador bloquear, fica a imagem de capa
  }, [paused])
  return (
    <video ref={video} muted loop playsInline autoPlay preload="auto" poster={cover} aria-label={label} {...props}>
      <source src={mp4} type="video/mp4" />
      <source src={webm} type="video/webm" />
    </video>
  )
}

function Compare({ paused }) {
  const { settings } = useSite()
  const cups = [
    { name: 'Tradicional', mp4: darkMp4, webm: darkWebm, cover: darkPoster, label: 'Xícara de café tradicional, bem escuro, soltando fumaça', border: 'border-leite/20' },
    { name: 'Especial', mp4: specialMp4, webm: specialWebm, cover: specialPoster, label: 'Xícara de café especial, de tom avermelhado, soltando fumaça', border: 'border-ouro' },
  ]
  return (
    <Frame bg="radial-gradient(80% 80% at 70% 60%, #4a2a18, #160b07)">
      <Copy title={settings.heroCompareTitle} text={settings.heroCompareText} cta="Conhecer os cafés" to="cafes" />
      <div className="a-text flex w-full max-w-xl flex-1 items-center justify-center gap-3 sm:gap-5 lg:h-full" style={delay(0.4)}>
        {cups.map(({ name, border, ...video }) => (
          <figure key={name} className="min-w-0 flex-1 text-center">
            <Loop {...video} paused={paused} className={`aspect-[4/5] w-full rounded-3xl border-2 object-cover shadow-2xl ${border}`} />
            <figcaption className="title mt-3 text-xl sm:text-2xl">{name}</figcaption>
          </figure>
        ))}
      </div>
    </Frame>
  )
}

function Brew({ paused }) {
  const { settings } = useSite()
  const video = useRef(null)
  useEffect(() => {
    if (paused) video.current.pause()
    else video.current.play().catch(() => {}) // se o navegador bloquear, fica a imagem de capa
  }, [paused])
  return (
    <Frame bg="#0f0705" backdrop={
      <div className="absolute inset-0 lg:left-auto lg:w-[52%]">
        <video ref={video} muted loop playsInline autoPlay preload="auto" poster={poster} aria-label="Café sendo coado" className="size-full object-cover object-bottom lg:object-center">
          <source src={videoMp4} type="video/mp4" />
          <source src={videoWebm} type="video/webm" />
        </video>
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-b from-[#0f0705] via-[#0f0705]/60 via-40% to-transparent to-70% lg:bg-linear-to-r lg:via-transparent lg:via-35%" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-[#0f0705] to-transparent" />
      </div>
    }>
      <Copy title={settings.heroBrewTitle} text={settings.heroBrewText} cta="Ver guia de moagem" to="moagem" />
    </Frame>
  )
}

export const scenes = [
  { id: 'origem', label: 'Nossa origem', Scene: Origin },
  { id: 'momentos', label: 'Hora do dia', Scene: Moments },
  { id: 'especial', label: 'Café especial', Scene: Compare },
  { id: 'preparo', label: 'Preparo', Scene: Brew, seconds: 17 },
]
