import { FormPVData } from '../types'

const STORAGE_PREFIX = 'pv_ecs_'
const COMPLETED_PVS_KEY = `${STORAGE_PREFIX}completed`
const FORM_DRAFT_KEY = (lot: string) => `${STORAGE_PREFIX}draft_${lot}`
const POWER_AUTOMATE_URL_KEY = `${STORAGE_PREFIX}power_automate_url`

export const storage = {
  // Gestion du formulaire en cours
  saveDraft: (lot: string, data: Partial<FormPVData>) => {
    localStorage.setItem(FORM_DRAFT_KEY(lot), JSON.stringify(data))
  },

  getDraft: (lot: string): Partial<FormPVData> | null => {
    const draft = localStorage.getItem(FORM_DRAFT_KEY(lot))
    return draft ? JSON.parse(draft) : null
  },

  deleteDraft: (lot: string) => {
    localStorage.removeItem(FORM_DRAFT_KEY(lot))
  },

  // Gestion des PV complétés
  markCompleted: (lot: string) => {
    const completed = storage.getCompleted()
    if (!completed.includes(lot)) {
      completed.push(lot)
      localStorage.setItem(COMPLETED_PVS_KEY, JSON.stringify(completed))
    }
  },

  getCompleted: (): string[] => {
    const completed = localStorage.getItem(COMPLETED_PVS_KEY)
    return completed ? JSON.parse(completed) : []
  },

  unmarkCompleted: (lot: string) => {
    const completed = storage.getCompleted()
    const filtered = completed.filter(l => l !== lot)
    localStorage.setItem(COMPLETED_PVS_KEY, JSON.stringify(filtered))
  },

  // Gestion URL Power Automate
  setPowerAutomateUrl: (url: string) => {
    localStorage.setItem(POWER_AUTOMATE_URL_KEY, url)
  },

  getPowerAutomateUrl: (): string | null => {
    return localStorage.getItem(POWER_AUTOMATE_URL_KEY)
  },

  // Utilitaires
  clearAll: () => {
    const keys = Object.keys(localStorage)
    keys.forEach(key => {
      if (key.startsWith(STORAGE_PREFIX)) {
        localStorage.removeItem(key)
      }
    })
  },

  getCompletionStats: (totalCount: number) => {
    const completed = storage.getCompleted().length
    return {
      completed,
      remaining: totalCount - completed,
      percentage: Math.round((completed / totalCount) * 100),
    }
  },
}
