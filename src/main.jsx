import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter } from 'react-router-dom'
import '@fontsource/young-serif/latin-400.css'
import '@fontsource-variable/figtree'
import './index.css'
import App from './App.jsx'
import { isDemo } from './lib/supabase.js'

// A prévia é um arquivo local, por isso usa rotas com "#"
const Router = isDemo ? HashRouter : BrowserRouter
createRoot(document.getElementById('root')).render(<Router><App /></Router>)
