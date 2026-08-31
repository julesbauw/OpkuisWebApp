import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// HashRouter, niet BrowserRouter: GitHub Pages heeft geen SPA-fallback, dus een
// refresh op een subpad zou anders een 404 geven.
import { HashRouter } from 'react-router-dom'
import { App } from './App'
import { WriteGateProvider } from './hooks/useWriteGate'
import { ScheduleDraftProvider } from './hooks/useScheduleDraft'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <WriteGateProvider>
        <ScheduleDraftProvider>
          <App />
        </ScheduleDraftProvider>
      </WriteGateProvider>
    </HashRouter>
  </StrictMode>,
)
