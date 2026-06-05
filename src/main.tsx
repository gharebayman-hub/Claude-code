import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './styles/index.css'
import { registerSW } from 'virtual:pwa-register'
import { syncManager } from './lib/syncManager'

// Register service worker
registerSW({ immediate: true })

// Initialize offline sync manager
syncManager.startSync()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
