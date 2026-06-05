export interface Logement {
  lot: string
  adresse: string
  porte: string
  etage: string
  type: string
  locataire: string
  tel: string
  vacant: boolean
  capacite: string
}

export interface FormPVData {
  lot: string
  adresse: string
  porte: string
  etage: string
  type: string
  locataire: string
  tel: string
  capacite: string
  vacant: boolean
  technicien: string
  n_serie: string
  date_intervention: string
  decision_reception: 'ok' | 'avec_reserves' | 'refusee'
  reserves: string
  delai_reserves: string
  photos: PhotoData[]
  signature_technicien: string | null
  signature_locataire: string | null
}

export interface PhotoData {
  label: 'avant' | 'apres' | 'supplementaire'
  data: string
  name: string
  timestamp: number
}

export interface SyncPayload {
  lot: string
  adresse: string
  porte: string
  etage: string
  type: string
  locataire: string
  tel: string
  capacite: string
  vacant: boolean
  technicien: string
  n_serie: string
  date_intervention: string
  decision_reception: string
  reserves: string
  delai_reserves: string
  pdf_base64: string
  pdf_filename: string
  photos: Array<{
    label: string
    data: string
    name: string
  }>
  operation: string
  timestamp: string
}
