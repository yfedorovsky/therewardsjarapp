import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/nunito/wght.css'
import './index.css'
import App from './App.tsx'
import { installAudioUnlock } from './lib/sounds.ts'
import { keepAppUpdated } from './lib/updates.ts'

installAudioUnlock()
keepAppUpdated()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
