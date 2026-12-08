import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// "npm run previa" gera um único HTML de demonstração, sem Supabase
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), mode === 'previa' && viteSingleFile()],
  publicDir: mode === 'previa' ? false : 'public',
  build: { outDir: mode === 'previa' ? 'dist-previa' : 'dist' },
  assetsInclude: ['**/*.webm'],
}))
