import 'bootstrap/dist/css/bootstrap.min.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import SettingsProvider from './settings/SettingsProvider.jsx'
import './index.css'
import App from './App.jsx'

// BrowserRouter avvolge tutta l'app: legge l'indirizzo del browser
// e permette ai componenti dentro di usare Routes, Link e gli hook del router.
// SettingsProvider dà a tutti i componenti la lingua e la modalità accessibilità.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SettingsProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </SettingsProvider>
  </StrictMode>,
)
