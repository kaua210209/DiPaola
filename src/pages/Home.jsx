import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Carousel from '../carousel/Carousel.jsx'
import Catalog from '../components/Catalog.jsx'
import Moments from '../components/Moments.jsx'
import GrindGuide from '../components/GrindGuide.jsx'
import Story from '../components/Story.jsx'

export default function Home() {
  const { state } = useLocation()
  useEffect(() => {
    if (!state?.section) {
      window.scrollTo({ top: 0, behavior: 'instant' }) // sem return: o navegador pode devolver uma Promise
      return
    }
    const frame = requestAnimationFrame(() => document.getElementById(state.section)?.scrollIntoView({ behavior: 'smooth' }))
    return () => cancelAnimationFrame(frame)
  }, [state])
  return (
    <>
      <Carousel />
      <Catalog />
      <Moments />
      <GrindGuide />
      <Story />
    </>
  )
}
