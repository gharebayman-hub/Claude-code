import { useState } from 'react'
import { FormPVData } from '../types'
import { pdfGenerator } from '../lib/pdfGenerator'
import { storage } from '../lib/storage'

interface PDFPreviewProps {
  formData: Partial<FormPVData>
  onBack: () => void
  pdfDataUrl: string
}

export default function PDFPreview({ formData, onBack, pdfDataUrl }: PDFPreviewProps) {
  const [isDownloading, setIsDownloading] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [syncStatus, setSyncStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [syncMessage, setSyncMessage] = useState('')

  const filename = pdfGenerator.generateFilename(formData)

  const handleDownload = async () => {
    try {
      setIsDownloading(true)
      pdfGenerator.downloadPDF(pdfDataUrl, filename)

      // Marquer comme complété
      storage.markCompleted(formData.lot || '')

      // Attendre un peu avant de revenir
      setTimeout(onBack, 1000)
    } catch (error) {
      console.error('Download error:', error)
    } finally {
      setIsDownloading(false)
    }
  }

  const handleSync = async () => {
    try {
      setIsSyncing(true)
      setSyncStatus('idle')

      const powerAutomateUrl = storage.getPowerAutomateUrl()
      if (!powerAutomateUrl) {
        setSyncStatus('error')
        setSyncMessage('URL Power Automate non configurée')
        return
      }

      // Créer le payload
      const base64PDF = pdfGenerator.getPDFBase64(pdfDataUrl)
      const payload = {
        lot: formData.lot,
        adresse: formData.adresse,
        porte: formData.porte,
        etage: formData.etage,
        type: formData.type,
        locataire: formData.locataire,
        tel: formData.tel,
        capacite: formData.capacite,
        vacant: formData.vacant,
        technicien: formData.technicien,
        n_serie: formData.n_serie,
        date_intervention: formData.date_intervention,
        decision_reception: formData.decision_reception,
        reserves: formData.reserves || '',
        delai_reserves: formData.delai_reserves || '',
        pdf_base64: base64PDF,
        pdf_filename: filename,
        photos: formData.photos?.map(p => ({
          label: p.label,
          data: p.data,
          name: p.name,
        })) || [],
        operation: '0094_Dimitrov_Bobigny',
        timestamp: new Date().toISOString(),
      }

      // Envoyer vers Power Automate
      const response = await fetch(powerAutomateUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        throw new Error(`Power Automate error: ${response.status}`)
      }

      // Succès
      setSyncStatus('success')
      setSyncMessage('✓ Synchronisé vers SharePoint avec succès !')

      // Marquer comme complété
      storage.markCompleted(formData.lot || '')

      // Revenir après 2 secondes
      setTimeout(onBack, 2000)
    } catch (error) {
      console.error('Sync error:', error)
      setSyncStatus('error')
      setSyncMessage(`Erreur: ${(error as Error).message}`)
    } finally {
      setIsSyncing(false)
    }
  }

  const hasNetwork = navigator.onLine

  return (
    <div className="space-y-4">
      <div className="card">
        <h2 className="text-xl font-bold text-lafia-navy mb-4">Aperçu du PDF</h2>

        {/* Aperçu PDF en iframe */}
        <div className="mb-4 border-2 border-gray-300 rounded-lg overflow-hidden">
          <iframe
            src={pdfDataUrl}
            className="w-full h-96"
            title="PDF Preview"
          />
        </div>

        {/* Infos */}
        <div className="p-3 bg-blue-50 rounded-lg text-sm text-blue-800 mb-4">
          <p>
            <strong>Fichier:</strong> {filename}
          </p>
          <p>
            <strong>Lot:</strong> {formData.lot} - {formData.locataire || 'Vacant'}
          </p>
          <p>
            <strong>Statut:</strong> Prêt pour téléchargement {hasNetwork && '& synchronisation'}
          </p>
        </div>

        {/* Messages */}
        {syncStatus === 'success' && (
          <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-green-800 mb-4">
            {syncMessage}
          </div>
        )}

        {syncStatus === 'error' && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 mb-4">
            {syncMessage}
          </div>
        )}

        {/* Boutons d'action */}
        <div className="space-y-3">
          <button
            onClick={handleDownload}
            disabled={isDownloading}
            className="w-full btn-success"
          >
            {isDownloading ? '⏳ Téléchargement...' : '⬇️ Télécharger le PDF'}
          </button>

          {hasNetwork && (
            <button
              onClick={handleSync}
              disabled={isSyncing}
              className="w-full btn-primary"
            >
              {isSyncing ? '🔄 Synchronisation...' : '☁️ Synchroniser vers SharePoint'}
            </button>
          )}

          {!hasNetwork && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-800 text-sm">
              📡 Mode offline détecté. Le bouton de synchronisation sera actif dès que la connexion sera rétablie.
            </div>
          )}
        </div>
      </div>

      {/* Bouton retour */}
      <button onClick={onBack} className="w-full btn-secondary">
        ← Retour au formulaire
      </button>
    </div>
  )
}
