import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './workspace.css'
import App from './App'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Root element #root was not found in index.html')
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    // Warm export chunks after startup so a controlled tab can use them offline.
    const prepareExports = () => {
      if (!navigator.onLine || !navigator.serviceWorker.controller) return
      const load = async () => {
        await import('pdf-lib')
        await import('jszip')
      }
      const prepare = () => { void load().catch(() => { /* Retry on export. */ }) }
      if ('requestIdleCallback' in window) window.requestIdleCallback(prepare, { timeout: 10000 })
      else setTimeout(prepare, 1500)
    }
    navigator.serviceWorker.addEventListener('controllerchange', prepareExports)
    window.addEventListener('online', prepareExports)
    void navigator.serviceWorker.register('/sw.js').then(prepareExports).catch(() => {
      // Keep the app usable even if offline caching cannot be installed.
    })
  })
}
