// Morros da Zona da Mata, o mesmo desenho dos rótulos
const layers = [
  'M0 120 C150 40 260 150 420 95 S700 30 860 105 S1100 140 1200 120 C1350 40 1460 150 1620 95 S1900 30 2060 105 S2300 140 2400 120 V220 H0Z',
  'M0 160 C180 105 300 190 520 150 S820 90 980 155 S1130 175 1200 160 C1380 105 1500 190 1720 150 S2020 90 2180 155 S2330 175 2400 160 V220 H0Z',
]

export default function Hills({ colors = ['#4a2415', '#2a140c'], className = '', moving = false }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none overflow-hidden ${className}`}>
      <svg viewBox="0 0 2400 220" preserveAspectRatio="none" className={`h-full w-[200%] ${moving ? 'a-drift' : ''}`}>
        {layers.map((d, i) => <path key={d} d={d} fill={colors[i]} />)}
      </svg>
    </div>
  )
}
