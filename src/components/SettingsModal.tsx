import { useState } from 'react'
import { storage } from '../lib/storage'
import { powerAutomate } from '../lib/powerAutomate'

interface SettingsModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const [url, setUrl] = useState(storage.getPowerAutomateUrl() || '')
  const [validationError, setValidationError] = useState('')
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle')

  const handleSave = () => {
    setValidationError('')

    if (!url.trim()) {
      setValidationError('L\'URL est requise')
      return
    }

    if (!powerAutomate.validateUrl(url)) {
      setValidationError('L\'URL n\'est pas valide (doit commencer par http:// ou https://)')
      return
    }

    setSaveStatus('saving')
    storage.setPowerAutomateUrl(url)

    setTimeout(() => {
      setSaveStatus('saved')
      setTimeout(() => {
        setSaveStatus('idle')
        onClose()
      }, 1000)
    }, 500)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6 space-y-4">
        <h2 className="text-xl font-bold text-lafia-navy">Configuration Power Automate</h2>

        <div className="space-y-2">
          <label className="form-label">Webhook URL *</label>
          <input
            type="url"
            className="form-input"
            placeholder="https://prod-XX.westeurope.logic.azure.com:443/workflows/..."
            value={url}
            onChange={(e) => {
              setUrl(e.target.value)
              setValidationError('')
            }}
          />
          <p className="text-xs text-gray-600">
            URL du webhook Power Automate pour la synchronisation vers SharePoint
          </p>
        </div>

        {validationError && (
          <div className="p-2 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">
            {validationError}
          </div>
        )}

        {saveStatus === 'saved' && (
          <div className="p-2 bg-green-50 border border-green-200 rounded-lg text-green-800 text-sm">
            ✓ Configuration sauvegardée
          </div>
        )}

        <div className="flex gap-2">
          <button onClick={onClose} className="flex-1 btn-secondary">
            Annuler
          </button>
          <button
            onClick={handleSave}
            disabled={saveStatus === 'saving'}
            className="flex-1 btn-primary"
          >
            {saveStatus === 'saving' ? 'Sauvegarde...' : 'Sauvegarder'}
          </button>
        </div>
      </div>
    </div>
  )
}
