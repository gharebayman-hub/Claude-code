import { useState, useEffect } from 'react'
import { syncManager } from '../lib/syncManager'

export default function NetworkStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const [status, setStatus] = useState<{
    isOnline: boolean
    pending: number
    synced: number
    total: number
  } | null>(null)

  useEffect(() => {
    const updateStatus = async () => {
      const s = await syncManager.getStatus()
      setStatus(s)
      setIsOnline(s.isOnline)
    }

    updateStatus()

    const interval = setInterval(updateStatus, 5000)
    window.addEventListener('online', updateStatus)
    window.addEventListener('offline', updateStatus)

    return () => {
      clearInterval(interval)
      window.removeEventListener('online', updateStatus)
      window.removeEventListener('offline', updateStatus)
    }
  }, [])

  if (isOnline && (!status || status.pending === 0)) {
    return null // Pas d'affichage si tout va bien
  }

  return (
    <div className="fixed bottom-4 right-4 max-w-sm z-40">
      {!isOnline ? (
        <div className="bg-yellow-100 border border-yellow-400 text-yellow-800 px-4 py-3 rounded-lg shadow-lg">
          <p className="font-bold text-sm flex items-center gap-2">
            <span className="text-xl">📡</span>
            Mode offline
          </p>
          <p className="text-xs mt-1">Les PV seront synchronisés automatiquement au retour du réseau.</p>
        </div>
      ) : status && status.pending > 0 ? (
        <div className="bg-blue-100 border border-blue-400 text-blue-800 px-4 py-3 rounded-lg shadow-lg">
          <p className="font-bold text-sm flex items-center gap-2">
            <span className="text-xl">🔄</span>
            Synchronisation en cours
          </p>
          <p className="text-xs mt-1">
            {status.pending} PV en attente · {status.synced} synchronisé{status.synced > 1 ? 's' : ''}
          </p>
        </div>
      ) : null}
    </div>
  )
}
