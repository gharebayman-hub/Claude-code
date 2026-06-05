import { SyncPayload } from '../types'

export const powerAutomate = {
  sync: async (payload: SyncPayload, webhookUrl: string): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      return {
        success: true,
        message: 'Synchronisation réussie vers SharePoint',
      }
    } catch (error) {
      console.error('Power Automate sync error:', error)
      throw new Error(`Erreur de synchronisation: ${(error as Error).message}`)
    }
  },

  validateUrl: (url: string): boolean => {
    try {
      new URL(url)
      return url.startsWith('http://') || url.startsWith('https://')
    } catch {
      return false
    }
  },
}
