import { useRef, useEffect, useState } from 'react'
import { FormPVData } from '../types'
import SignaturePadLib from 'signature_pad'

interface SignaturePadProps {
  formData: Partial<FormPVData>
  onSignatureTechnicienChange: (signature: string | null) => void
  onSignatureLocataireChange: (signature: string | null) => void
}

function SignatureCanvas({
  label,
  value,
  onChange,
  isVacant,
}: {
  label: string
  value: string | null
  onChange: (sig: string | null) => void
  isVacant: boolean
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sigPadRef = useRef<SignaturePadLib | null>(null)

  useEffect(() => {
    if (!canvasRef.current) return

    const canvas = canvasRef.current
    const ratio = window.devicePixelRatio || 1
    const width = canvas.offsetWidth
    const height = canvas.offsetHeight

    canvas.width = width * ratio
    canvas.height = height * ratio
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`

    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.scale(ratio, ratio)
    }

    const signaturePad = new SignaturePadLib(canvas, {
      penColor: 'rgb(27, 58, 107)',
      minWidth: 1.5,
      maxWidth: 2.5,
    })

    sigPadRef.current = signaturePad

    // Charger signature précédente si présente
    if (value) {
      signaturePad.fromDataURL(value)
    }

    return () => {
      // Cleanup
    }
  }, [value])

  const handleClear = () => {
    if (sigPadRef.current) {
      sigPadRef.current.clear()
      onChange(null)
    }
  }

  const handleSave = () => {
    if (sigPadRef.current && !sigPadRef.current.isEmpty()) {
      const dataURL = sigPadRef.current.toDataURL('image/png')
      onChange(dataURL)
    }
  }

  return (
    <div className="space-y-3">
      <div>
        <h3 className="font-bold text-gray-900 mb-2">{label}</h3>
        {isVacant && (
          <p className="text-sm text-yellow-700 mb-2">Logement vacant - Signature MOA/Maître d'ouvrage requise</p>
        )}
        <canvas
          ref={canvasRef}
          className="w-full h-40 border-2 border-lafia-navy rounded-lg cursor-crosshair bg-white"
        />
      </div>
      <div className="flex gap-2">
        <button onClick={handleClear} className="flex-1 btn-secondary text-sm">
          Effacer
        </button>
        <button
          onClick={handleSave}
          className="flex-1 btn-success text-sm"
        >
          {value ? '✓ Signature enregistrée' : 'Enregistrer'}
        </button>
      </div>
      {value && (
        <div className="flex items-center gap-2 text-green-600 text-sm">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
          Signature enregistrée
        </div>
      )}
    </div>
  )
}

export default function SignaturePad({
  formData,
  onSignatureTechnicienChange,
  onSignatureLocataireChange,
}: SignaturePadProps) {
  const [acceptLegalNotice, setAcceptLegalNotice] = useState(false)

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-lafia-navy">Signatures</h2>

      {/* Signature Technicien */}
      <SignatureCanvas
        label="Signature du technicien LAFIA"
        value={formData.signature_technicien || null}
        onChange={onSignatureTechnicienChange}
        isVacant={false}
      />

      <div className="divider" />

      {/* Signature Locataire ou MOA */}
      <SignatureCanvas
        label={
          formData.vacant
            ? 'Signature du Maître d\'ouvrage (logement vacant)'
            : 'Signature du locataire'
        }
        value={formData.signature_locataire || null}
        onChange={onSignatureLocataireChange}
        isVacant={formData.vacant || false}
      />

      <div className="divider" />

      {/* Mention légale */}
      <div className="p-4 bg-lafia-navy bg-opacity-10 border border-lafia-navy rounded-lg space-y-3">
        <p className="text-sm font-medium text-gray-900">Mention légale importante</p>
        <p className="text-sm text-gray-700 italic">
          "Les garanties découlant des articles 1792, 1792-2 et 1792-3 du Code Civil courent à
          compter de la signature du présent procès-verbal de réception."
        </p>
        <label className="flex items-start gap-2 cursor-pointer">
          <input
            type="checkbox"
            className="form-checkbox mt-1"
            checked={acceptLegalNotice}
            onChange={(e) => setAcceptLegalNotice(e.target.checked)}
          />
          <span className="text-sm text-gray-700">
            J'accepte les conditions légales et confirme que les signatures ci-dessus représentent
            mon accord
          </span>
        </label>
      </div>

      {/* Status */}
      <div className="p-3 bg-blue-50 rounded-lg text-sm text-blue-800">
        {formData.signature_technicien && formData.signature_locataire && acceptLegalNotice
          ? '✓ Signatures valides - Prêt pour génération PDF'
          : formData.signature_technicien && formData.signature_locataire
            ? '⚠ Acceptez les conditions légales'
            : '⚠ Les deux signatures sont requises'}
      </div>
    </div>
  )
}
