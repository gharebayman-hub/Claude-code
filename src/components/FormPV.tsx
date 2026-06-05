import { useState, useEffect } from 'react'
import { Logement, FormPVData } from '../types'
import { storage } from '../lib/storage'
import { pdfGenerator } from '../lib/pdfGenerator'
import PhotoCapture from './PhotoCapture'
import SignaturePad from './SignaturePad'
import PDFPreview from './PDFPreview'

interface FormPVProps {
  logement: Logement
  onBack: () => void
}

const defaultFormData = (logement: Logement): Partial<FormPVData> => ({
  lot: logement.lot,
  adresse: logement.adresse,
  porte: logement.porte,
  etage: logement.etage,
  type: logement.type,
  locataire: logement.locataire,
  tel: logement.tel,
  capacite: logement.capacite,
  vacant: logement.vacant,
  technicien: '',
  n_serie: '',
  date_intervention: new Date().toISOString().split('T')[0],
  decision_reception: 'ok',
  reserves: '',
  delai_reserves: '',
  photos: [],
  signature_technicien: null,
  signature_locataire: null,
})

export default function FormPV({ logement, onBack }: FormPVProps) {
  const [formData, setFormData] = useState<Partial<FormPVData>>(() => {
    const saved = storage.getDraft(logement.lot)
    return saved || defaultFormData(logement)
  })

  const [activeTab, setActiveTab] = useState<'infos' | 'photos' | 'signatures' | 'pdf'>('infos')
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [pdfDataUrl, setPdfDataUrl] = useState<string | null>(null)

  // Auto-save à chaque changement
  useEffect(() => {
    const timer = setTimeout(() => {
      storage.saveDraft(logement.lot, formData)
      setSaveStatus('saved')
      setTimeout(() => setSaveStatus('idle'), 2000)
    }, 500)
    return () => clearTimeout(timer)
  }, [formData, logement.lot])

  const handleFieldChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    setSaveStatus('saving')
  }

  const isFormComplete = () => {
    return (
      formData.technicien &&
      formData.n_serie &&
      formData.date_intervention &&
      formData.photos?.length === 2 &&
      formData.signature_technicien &&
      formData.signature_locataire &&
      (formData.decision_reception !== 'avec_reserves' || (formData.reserves && formData.delai_reserves))
    )
  }

  const handleSubmit = () => {
    if (!isFormComplete()) {
      alert('Veuillez remplir tous les champs obligatoires et fournir les signatures.')
      return
    }
    // Générer le PDF
    const pdf = pdfGenerator.generatePV(formData)
    setPdfDataUrl(pdf)
    setActiveTab('pdf')
  }

  return (
    <div className="space-y-4">
      {/* Barre de navigation */}
      <div className="card p-0 overflow-hidden">
        <div className="flex border-b border-gray-200 flex-wrap">
          {['infos', 'photos', 'signatures', 'pdf'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              disabled={tab === 'pdf' && !isFormComplete()}
              className={`flex-1 py-3 font-medium transition-colors text-center text-sm md:text-base disabled:opacity-50 disabled:cursor-not-allowed ${
                activeTab === tab
                  ? 'bg-lafia-navy text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {tab === 'infos' && '1. Informations'}
              {tab === 'photos' && '2. Photos'}
              {tab === 'signatures' && '3. Signatures'}
              {tab === 'pdf' && '4. PDF'}
            </button>
          ))}
        </div>

        {/* Status de sauvegarde */}
        <div className="px-4 py-2 text-xs text-right">
          {saveStatus === 'saving' && <span className="text-yellow-600">Sauvegarde...</span>}
          {saveStatus === 'saved' && <span className="text-green-600">✓ Sauvegardé</span>}
        </div>
      </div>

      {/* Contenu des onglets */}
      <div className="card">
        {/* Onglet 1: Informations */}
        {activeTab === 'infos' && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-lafia-navy mb-4">Identification du logement</h2>

            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label">Lot</label>
                <input type="text" className="form-input" value={formData.lot} disabled />
              </div>
              <div className="form-group">
                <label className="form-label">Porte</label>
                <input type="text" className="form-input" value={formData.porte} disabled />
              </div>
              <div className="form-group col-span-2">
                <label className="form-label">Adresse</label>
                <input type="text" className="form-input" value={formData.adresse} disabled />
              </div>
              <div className="form-group">
                <label className="form-label">Étage</label>
                <input type="text" className="form-input" value={formData.etage} disabled />
              </div>
              <div className="form-group">
                <label className="form-label">Type / Capacité</label>
                <input
                  type="text"
                  className="form-input"
                  value={`${formData.type} / ${formData.capacite}L`}
                  disabled
                />
              </div>
              <div className="form-group col-span-2">
                <label className="form-label">Locataire</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.locataire || 'N/A'}
                  disabled
                />
              </div>
              <div className="form-group col-span-2">
                <label className="form-label">Téléphone</label>
                <input
                  type="tel"
                  className="form-input"
                  value={formData.tel || 'N/A'}
                  disabled
                />
              </div>
            </div>

            <div className="divider" />

            <h2 className="text-xl font-bold text-lafia-navy mb-4">Travaux réalisés</h2>

            <div className="grid grid-cols-1 gap-4">
              <div className="form-group">
                <label className="form-label">Technicien *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Nom du technicien"
                  value={formData.technicien || ''}
                  onChange={(e) => handleFieldChange('technicien', e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">N° de série du ballon *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ex: TH2025XXXXX"
                  value={formData.n_serie || ''}
                  onChange={(e) => handleFieldChange('n_serie', e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Date d'intervention *</label>
                <input
                  type="date"
                  className="form-input"
                  value={formData.date_intervention || ''}
                  onChange={(e) => handleFieldChange('date_intervention', e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="divider" />

            <h2 className="text-xl font-bold text-lafia-navy mb-4">Prestations exécutées</h2>

            <div className="space-y-2">
              {[
                'Dépose ancien chauffe-eau',
                'Installation nouveau ballon',
                'Raccordements eau chaude',
                'Raccordements électriques',
                'Tests et mise en service',
                'Mise aux normes garanties',
              ].map((prestation, idx) => (
                <label key={idx} className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" className="form-checkbox" defaultChecked />
                  <span className="text-gray-700">{prestation}</span>
                </label>
              ))}
            </div>

            <div className="divider" />

            <h2 className="text-xl font-bold text-lafia-navy mb-4">Décision de réception</h2>

            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="decision"
                  className="form-radio"
                  checked={formData.decision_reception === 'ok'}
                  onChange={() => handleFieldChange('decision_reception', 'ok')}
                />
                <span className="font-medium text-green-600">Sans réserves</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="decision"
                  className="form-radio"
                  checked={formData.decision_reception === 'avec_reserves'}
                  onChange={() => handleFieldChange('decision_reception', 'avec_reserves')}
                />
                <span className="font-medium text-yellow-600">Avec réserves</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="decision"
                  className="form-radio"
                  checked={formData.decision_reception === 'refusee'}
                  onChange={() => handleFieldChange('decision_reception', 'refusee')}
                />
                <span className="font-medium text-red-600">Refusée/Différée</span>
              </label>
            </div>

            {formData.decision_reception === 'avec_reserves' && (
              <div className="mt-4 p-4 bg-yellow-50 rounded-lg space-y-3">
                <div className="form-group">
                  <label className="form-label">État des réserves *</label>
                  <textarea
                    className="form-textarea h-20"
                    placeholder="Décrivez les réserves..."
                    value={formData.reserves || ''}
                    onChange={(e) => handleFieldChange('reserves', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Délai de levée des réserves *</label>
                  <input
                    type="date"
                    className="form-input"
                    value={formData.delai_reserves || ''}
                    onChange={(e) => handleFieldChange('delai_reserves', e.target.value)}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Onglet 2: Photos */}
        {activeTab === 'photos' && (
          <PhotoCapture
            formData={formData}
            onPhotosChange={(photos) => handleFieldChange('photos', photos)}
          />
        )}

        {/* Onglet 3: Signatures */}
        {activeTab === 'signatures' && (
          <SignaturePad
            formData={formData}
            onSignatureTechnicienChange={(sig) =>
              handleFieldChange('signature_technicien', sig)
            }
            onSignatureLocataireChange={(sig) =>
              handleFieldChange('signature_locataire', sig)
            }
          />
        )}

        {/* Onglet 4: PDF */}
        {activeTab === 'pdf' && pdfDataUrl && (
          <PDFPreview
            formData={formData}
            pdfDataUrl={pdfDataUrl}
            onBack={() => setActiveTab('infos')}
          />
        )}
      </div>

      {/* Boutons d'action */}
      <div className="flex gap-4 justify-between">
        <button onClick={onBack} className="btn-secondary">
          ← Retour à la liste
        </button>
        <button
          onClick={handleSubmit}
          disabled={!isFormComplete()}
          className="btn-success"
        >
          {isFormComplete()
            ? '✓ PV complet - Générer PDF'
            : '⚠ Complétez tous les champs'}
        </button>
      </div>
    </div>
  )
}
