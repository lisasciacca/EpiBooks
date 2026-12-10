import react from '@vitejs/plugin-react'
import netlify from '@netlify/vite-plugin'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Le funzioni (netlify/functions) leggono STRIVE_TOKEN e GOOGLE_BOOKS_KEY dalle variabili d'ambiente.
  // In locale le prendiamo dal file .env: loadEnv con prefisso '' le legge tutte e le mettiamo in process.env,
  // che esiste solo sul server di sviluppo. Nel sito finiscono solo le variabili VITE_, e qui non ce ne sono.
  for (const [key, value] of Object.entries(loadEnv(mode, process.cwd(), ''))) process.env[key] ??= value

  return {
    // netlify(): con npm run dev fa girare in locale anche le funzioni /api/..., come farà Netlify online.
    // Le edge functions non le usiamo: spente, così non serve scaricare Deno.
    plugins: [react(), netlify({ edgeFunctions: { enabled: false } })],
  }
})
