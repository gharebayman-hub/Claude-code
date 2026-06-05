import { useRef, useState } from 'react'
import { FormPVData, PhotoData } from '../types'
import { photoUtils } from '../lib/photoUtils'

interface PhotoCaptureProps {
  formData: Partial<FormPVData>
  onPhotosChange: (photos: PhotoData[]) => void
}

export default function PhotoCapture({ formData, onPhotosChange }: PhotoCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [cameraActive, setCameraActive] = useState(false)
  const [currentMode, setCurrentMode] = useState<'avant' | 'apres' | null>(null)
  const [previewImage, setPreviewImage] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const photos = formData.photos || []

  const startCamera = async (mode: 'avant' | 'apres') => {
    try {
      setError(null)
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setCameraActive(true)
        setCurrentMode(mode)
      }
    } catch (err) {
      setError('Impossible d\'accéder à la caméra. Utilisez le téléchargement de fichier.')
      console.error('Camera error:', err)
    }
  }

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks()
      tracks.forEach(track => track.stop())
    }
    setCameraActive(false)
    setCurrentMode(null)
    setPreviewImage(null)
  }

  const capturePhoto = async () => {
    if (!videoRef.current || !canvasRef.current || !currentMode) return

    try {
      setLoading(true)
      const context = canvasRef.current.getContext('2d')
      if (!context) throw new Error('Canvas context not available')

      canvasRef.current.width = videoRef.current.videoWidth
      canvasRef.current.height = videoRef.current.videoHeight
      context.drawImage(videoRef.current, 0, 0)

      const blob = await new Promise<Blob>(resolve => {
        canvasRef.current!.toBlob(b => resolve(b!), 'image/jpeg', 0.9)
      })

      const validation = photoUtils.validateImage(new File([blob], 'photo.jpg'))
      if (!validation.valid) {
        setError(validation.error || 'Erreur de validation')
        return
      }

      const compressed = await photoUtils.compressImage(blob)
      setPreviewImage(compressed)
    } catch (err) {
      setError('Erreur lors de la capture')
      console.error('Capture error:', err)
    } finally {
      setLoading(false)
    }
  }

  const savePhoto = () => {
    if (!previewImage || !currentMode) return

    const newPhoto: PhotoData = {
      label: currentMode,
      data: previewImage,
      name: photoUtils.generateFileName(
        currentMode,
        formData.lot || 'unknown'
      ),
      timestamp: Date.now(),
    }

    const updated = photos.filter(p => p.label !== currentMode)
    updated.push(newPhoto)
    onPhotosChange(updated)

    stopCamera()
  }

  const deletePhoto = (label: string) => {
    const updated = photos.filter(p => p.label !== label)
    onPhotosChange(updated)
  }

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setLoading(true)
      setError(null)
      const validation = photoUtils.validateImage(file)
      if (!validation.valid) {
        setError(validation.error)
        return
      }

      const compressed = await photoUtils.compressImage(file)

      // Déterminer le label basé sur le filename ou demander
      const label = window.confirm('Cette photo est-elle AVANT (OK) ou APRÈS (Annuler) ?')
        ? ('avant' as const)
        : ('apres' as const)

      const newPhoto: PhotoData = {
        label,
        data: compressed,
        name: photoUtils.generateFileName(label, formData.lot || 'unknown'),
        timestamp: Date.now(),
      }

      const updated = photos.filter(p => p.label !== label)
      updated.push(newPhoto)
      onPhotosChange(updated)

      e.target.value = ''
    } catch (err) {
      setError('Erreur lors du traitement de l\'image')
      console.error('File error:', err)
    } finally {
      setLoading(false)
    }
  }

  const beforePhoto = photos.find(p => p.label === 'avant')
  const afterPhoto = photos.find(p => p.label === 'apres')

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-lafia-navy">Photos du chantier</h2>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">
          {error}
        </div>
      )}

      {/* Caméra en direct */}
      {cameraActive && currentMode && (
        <div className="space-y-3">
          <div className="bg-black rounded-lg overflow-hidden">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full h-64 md:h-96 object-cover"
            />
          </div>
          {previewImage ? (
            <div className="space-y-3">
              <img
                src={previewImage}
                alt="Aperçu"
                className="w-full h-64 object-cover rounded-lg"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => setPreviewImage(null)}
                  className="flex-1 btn-secondary"
                >
                  Reprendre la photo
                </button>
                <button
                  onClick={savePhoto}
                  className="flex-1 btn-success"
                >
                  Valider cette photo
                </button>
              </div>
            </div>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={capturePhoto}
                disabled={loading}
                className="flex-1 btn-primary"
              >
                {loading ? 'Capture...' : '📷 Capturer'}
              </button>
              <button onClick={stopCamera} className="flex-1 btn-secondary">
                Annuler
              </button>
            </div>
          )}
        </div>
      )}

      {/* Sélection des photos */}
      {!cameraActive && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Photo AVANT */}
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
            <h3 className="font-bold text-gray-900 mb-3">📸 Photo AVANT</h3>
            {beforePhoto ? (
              <div className="space-y-2">
                <img
                  src={beforePhoto.data}
                  alt="Avant"
                  className="w-full h-40 object-cover rounded-lg"
                />
                <button
                  onClick={() => deletePhoto('avant')}
                  className="btn-danger w-full text-sm"
                >
                  Supprimer
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <button
                  onClick={() => startCamera('avant')}
                  className="btn-primary w-full"
                >
                  📷 Caméra
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-secondary w-full"
                >
                  📁 Fichier
                </button>
              </div>
            )}
          </div>

          {/* Photo APRÈS */}
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
            <h3 className="font-bold text-gray-900 mb-3">📸 Photo APRÈS</h3>
            {afterPhoto ? (
              <div className="space-y-2">
                <img
                  src={afterPhoto.data}
                  alt="Après"
                  className="w-full h-40 object-cover rounded-lg"
                />
                <button
                  onClick={() => deletePhoto('apres')}
                  className="btn-danger w-full text-sm"
                >
                  Supprimer
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <button
                  onClick={() => startCamera('apres')}
                  className="btn-primary w-full"
                >
                  📷 Caméra
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-secondary w-full"
                >
                  📁 Fichier
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Input fichier caché */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Canvas pour capture */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Status */}
      <div className="p-3 bg-blue-50 rounded-lg text-sm text-blue-800">
        {beforePhoto && afterPhoto
          ? '✓ Deux photos capturées - Prêt pour signatures'
          : `${photos.length}/2 photos - ${beforePhoto ? 'Photo APRÈS manquante' : afterPhoto ? 'Photo AVANT manquante' : 'Deux photos requises'}`}
      </div>
    </div>
  )
}
