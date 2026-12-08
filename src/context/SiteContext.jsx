import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { isDemo } from '../lib/supabase.js'
import { demoSite } from '../services/demo.js'
import { fetchPublicProducts } from '../services/products.js'
import { fetchSettings } from '../services/settings.js'

const SiteContext = createContext(null)
export const useSite = () => useContext(SiteContext)

export async function loadSite() {
  if (isDemo) return demoSite
  const [products, settings] = await Promise.all([fetchPublicProducts(), fetchSettings()])
  return { products, settings }
}

export function SiteProvider({ children }) {
  const [state, setState] = useState({ products: [], settings: null, loading: true, error: '' })

  const reload = useCallback(async () => {
    try {
      const data = await loadSite()
      setState({ ...data, loading: false, error: '' })
      return data
    } catch (e) {
      setState((s) => ({ ...s, loading: false, error: e.message }))
      return null
    }
  }, [])

  useEffect(() => {
    reload()
    // Ao voltar para a aba, busca preços e disponibilidade de novo
    const onVisible = () => document.visibilityState === 'visible' && reload()
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [reload])

  return <SiteContext.Provider value={{ ...state, reload }}>{children}</SiteContext.Provider>
}
