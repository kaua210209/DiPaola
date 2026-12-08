// Usado somente na prévia em arquivo único (sem Supabase)
import initial from '../data/initial.json'
import premium from '../assets/premium.webp'
import gourmet from '../assets/gourmet.webp'
import expresso from '../assets/expresso.webp'
import logo from '../assets/logo.webp'

const images = { premium, gourmet, expresso }
export const demoSite = {
  settings: { ...initial.settings, logoImage: logo },
  products: initial.products.map((p) => ({ ...p, main_image: images[p.id], extra_images: [], price: null, active: true, available: true, category: { name: 'Café especial' } })),
}
