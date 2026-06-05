export const photoUtils = {
  compressImage: async (
    file: Blob,
    maxWidth: number = 800,
    maxHeight: number = 800,
    quality: number = 0.75
  ): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = (e) => {
        const img = new Image()
        img.src = e.target?.result as string
        img.onload = () => {
          const canvas = document.createElement('canvas')
          let { width, height } = img

          // Respect aspect ratio
          if (width > height) {
            if (width > maxWidth) {
              height *= maxWidth / width
              width = maxWidth
            }
          } else {
            if (height > maxHeight) {
              width *= maxHeight / height
              height = maxHeight
            }
          }

          canvas.width = width
          canvas.height = height
          const ctx = canvas.getContext('2d')
          if (!ctx) {
            reject(new Error('Canvas context not available'))
            return
          }

          ctx.drawImage(img, 0, 0, width, height)
          const compressed = canvas.toDataURL('image/jpeg', quality)
          resolve(compressed)
        }
        img.onerror = () => reject(new Error('Image load failed'))
      }
      reader.onerror = () => reject(new Error('File read failed'))
    })
  },

  validateImage: (file: File): { valid: boolean; error?: string } => {
    const maxSize = 5 * 1024 * 1024 // 5MB
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

    if (!allowedTypes.includes(file.type)) {
      return { valid: false, error: 'Format non supporté. JPEG, PNG ou WebP requis.' }
    }

    if (file.size > maxSize) {
      return { valid: false, error: 'Fichier trop volumineux. Max 5MB.' }
    }

    return { valid: true }
  },

  generateFileName: (label: string, lot: string): string => {
    const timestamp = new Date().toISOString().split('T')[0]
    return `${lot}_${label}_${timestamp}.jpg`
  },
}
