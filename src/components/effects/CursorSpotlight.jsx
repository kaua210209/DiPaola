import { useEffect, useRef } from 'react'

// Luz suave que acompanha o mouse. Não aparece em telas de toque.
export default function CursorSpotlight() {
  const ref = useRef(null)
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    const el = ref.current
    let frame = 0
    const move = (e) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        el.style.setProperty('--x', `${e.clientX}px`)
        el.style.setProperty('--y', `${e.clientY}px`)
        el.style.opacity = 1
      })
    }
    const leave = () => (el.style.opacity = 0)
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => { cancelAnimationFrame(frame); window.removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', leave) }
  }, [])
  return <div ref={ref} aria-hidden="true" className="spotlight" />
}
