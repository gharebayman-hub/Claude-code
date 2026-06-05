import { offlineQueue } from './offlineQueue'
import { powerAutomate } from './powerAutomate'
import { storage } from './storage'

const RETRY_INTERVALS = [1000, 5000, 30000, 5 * 60000] // 1s, 5s, 30s, 5m

export const syncManager = {
  isOnline: () => navigator.onLine,

  startSync: () => {
    // Sync quand la connexion revient
    window.addEventListener('online', syncManager.syncPending)
    // Polling toutes les 30s en mode online
    const pollInterval = setInterval(async () => {
      if (syncManager.isOnline()) {
        await syncManager.syncPending()
      }
    }, 30000)

    return () => {
      window.removeEventListener('online', syncManager.syncPending)
      clearInterval(pollInterval)
    }
  },

  syncPending: async () => {
    if (!syncManager.isOnline()) return

    const webhookUrl = storage.getPowerAutomateUrl()
    if (!webhookUrl) {
      console.log('Sync skipped: Power Automate URL not configured')
      return
    }

    const queue = await offlineQueue.getQueue()
    const pending = queue.filter(item => item.status === 'pending')

    if (pending.length === 0) {
      console.log('No pending items to sync')
      return
    }

    console.log(`Syncing ${pending.length} items...`)

    for (const item of pending) {
      try {
        await powerAutomate.sync(item, webhookUrl)
        await offlineQueue.updateStatus(item.id, 'synced')
        await offlineQueue.removeFromQueue(item.id)
        storage.markCompleted(item.lot)
        console.log(`Synced: ${item.lot}`)
      } catch (error) {
        console.error(`Sync error for ${item.lot}:`, error)
        const shouldRetry = (item.retryCount || 0) < RETRY_INTERVALS.length
        if (shouldRetry) {
          await offlineQueue.updateStatus(item.id, 'failed')
        } else {
          console.error(`Max retries exceeded for ${item.lot}`)
          await offlineQueue.updateStatus(item.id, 'failed')
        }
      }
    }
  },

  queueForSync: async (payload: any) => {
    try {
      await offlineQueue.addToQueue(payload)
      console.log(`Added to sync queue: ${payload.lot}`)

      if (syncManager.isOnline()) {
        await syncManager.syncPending()
      }
    } catch (error) {
      console.error('Queue error:', error)
      throw error
    }
  },

  getStatus: async () => {
    const pending = await offlineQueue.getPendingCount()
    const queue = await offlineQueue.getQueue()
    const synced = queue.filter(item => item.status === 'synced').length

    return {
      isOnline: syncManager.isOnline(),
      pending,
      synced,
      total: queue.length,
    }
  },

  resetQueue: async () => {
    await offlineQueue.clearQueue()
  },
}
