import { useRef, useState } from 'react'
import { scenes } from './Scenes.jsx'

export default function Carousel() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false) // começa tocando sozinho
  const touch = useRef(null)
  const go = (i) => setIndex((i + scenes.length) % scenes.length)

  const { Scene, label, seconds = 9 } = scenes[index]
  return (
    <section id="inicio" aria-roledescription="carrossel" aria-label="Destaques"
      className={`relative h-svh max-h-[56rem] min-h-[40rem] bg-torra ${paused ? 'paused' : ''}`}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1)) }}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') go(index + 1); if (e.key === 'ArrowLeft') go(index - 1) }}>
      <div key={index} aria-label={label} aria-roledescription="slide" className="absolute inset-0"><Scene paused={paused} /></div>
      <div className="absolute inset-x-0 bottom-0 z-30 mx-auto flex max-w-6xl items-end gap-3 px-5 pb-5 text-leite">
        {scenes.map((s, i) => (
          <button key={s.id} onClick={() => go(i)} aria-current={i === index} className="flex-1 cursor-pointer py-2 text-left">
            <span className={`mb-2 hidden text-sm sm:block ${i === index ? '' : 'opacity-60'}`}>{s.label}</span>
            <span className="block h-1 overflow-hidden rounded bg-leite/25">
              {i === index && <span key={index} onAnimationEnd={() => go(index + 1)} className="progress block h-full origin-left bg-ouro" style={{ animationDuration: `${seconds}s` }} />}
            </span>
            <span className="sr-only sm:hidden">{s.label}</span>
          </button>
        ))}
        <button onClick={() => setPaused(!paused)} aria-label={paused ? 'Reproduzir animação' : 'Pausar animação'}
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-leite/40 hover:bg-leite/10">
          <svg viewBox="0 0 16 16" className="size-4 fill-current">{paused ? <path d="M4 2l10 6-10 6z" /> : <path d="M3 2h4v12H3zM9 2h4v12H9z" />}</svg>
        </button>
      </div>
    </section>
  )
}
