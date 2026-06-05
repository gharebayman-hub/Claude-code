import { FormPVData, SyncPayload } from '../types'

const DB_NAME = 'pv_ecs_offline'
const STORE_NAME = 'sync_queue'
const DB_VERSION = 1

export const offlineQueue = {
  openDB: async (): Promise<IDBDatabase> => {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION)

      request.onerror = () => reject(request.error)
      request.onsuccess = () => resolve(request.result)
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true })
        }
      }
    })
  },

  addToQueue: async (payload: SyncPayload): Promise<number> => {
    const db = await offlineQueue.openDB()
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite')
      const store = transaction.objectStore(STORE_NAME)
      const request = store.add({
        ...payload,
        status: 'pending',
        timestamp: new Date().toISOString(),
        retryCount: 0,
      })

      request.onerror = () => reject(request.error)
      request.onsuccess = () => resolve(request.result as number)
    })
  },

  getQueue: async (): Promise<(SyncPayload & { id: number; status: string; retryCount: number })[]> => {
    const db = await offlineQueue.openDB()
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readonly')
      const store = transaction.objectStore(STORE_NAME)
      const request = store.getAll()

      request.onerror = () => reject(request.error)
      request.onsuccess = () => resolve(request.result as any[])
    })
  },

  updateStatus: async (id: number, status: 'pending' | 'synced' | 'failed'): Promise<void> => {
    const db = await offlineQueue.openDB()
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite')
      const store = transaction.objectStore(STORE_NAME)
      const request = store.get(id)

      request.onsuccess = () => {
        const record = request.result
        if (record) {
          record.status = status
          record.lastUpdate = new Date().toISOString()
          if (status === 'failed') {
            record.retryCount = (record.retryCount || 0) + 1
          }
          store.put(record)
        }
      }
      request.onerror = () => reject(request.error)

      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(transaction.error)
    })
  },

  removeFromQueue: async (id: number): Promise<void> => {
    const db = await offlineQueue.openDB()
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite')
      const store = transaction.objectStore(STORE_NAME)
      const request = store.delete(id)

      request.onerror = () => reject(request.error)
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(transaction.error)
    })
  },

  clearQueue: async (): Promise<void> => {
    const db = await offlineQueue.openDB()
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite')
      const store = transaction.objectStore(STORE_NAME)
      const request = store.clear()

      request.onerror = () => reject(request.error)
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(transaction.error)
    })
  },

  getPendingCount: async (): Promise<number> => {
    const queue = await offlineQueue.getQueue()
    return queue.filter(item => item.status === 'pending').length
  },
}
