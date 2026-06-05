import { useState, useMemo } from 'react'
import { Logement } from '../types'
import { storage } from '../lib/storage'

interface LogementListProps {
  logements: Logement[]
  onSelectLogement: (logement: Logement) => void
}

export default function LogementList({ logements, onSelectLogement }: LogementListProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [expandedBuilding, setExpandedBuilding] = useState<string | null>(null)
  const completed = storage.getCompleted()
  const stats = storage.getCompletionStats(logements.length)

  const groupedByBuilding = useMemo(() => {
    const grouped = new Map<string, Logement[]>()
    logements.forEach(log => {
      if (!grouped.has(log.adresse)) {
        grouped.set(log.adresse, [])
      }
      grouped.get(log.adresse)!.push(log)
    })
    return Array.from(grouped.entries()).sort((a, b) => a[0].localeCompare(b[0]))
  }, [logements])

  const filteredBuildings = useMemo(() => {
    if (!searchTerm) return groupedByBuilding

    const term = searchTerm.toLowerCase()
    return groupedByBuilding
      .map(([building, logs]) => [
        building,
        logs.filter(
          log =>
            log.lot.includes(term) ||
            log.locataire.toLowerCase().includes(term) ||
            building.toLowerCase().includes(term) ||
            log.porte.includes(term)
        ),
      ])
      .filter(([_, logs]) => (logs as Logement[]).length > 0) as [string, Logement[]][]
  }, [groupedByBuilding, searchTerm])

  return (
    <div className="space-y-4">
      {/* En-tête avec stats */}
      <div className="card">
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-center">
            <p className="text-3xl font-bold text-lafia-navy">{stats.completed}</p>
            <p className="text-sm text-gray-600">PV complétés</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-yellow-600">{stats.remaining}</p>
            <p className="text-sm text-gray-600">Restants</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-green-600">{stats.percentage}%</p>
            <p className="text-sm text-gray-600">Progression</p>
          </div>
        </div>

        {/* Barre de progression */}
        <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-green-400 to-green-600 transition-all duration-500"
            style={{ width: `${stats.percentage}%` }}
          />
        </div>
      </div>

      {/* Barre de recherche */}
      <div className="card">
        <input
          type="text"
          placeholder="Chercher un logement... (lot, locataire, adresse, porte)"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="form-input w-full"
        />
      </div>

      {/* Bâtiments et logements */}
      <div className="space-y-2">
        {filteredBuildings.map(([building, logs]) => (
          <div key={building} className="card p-0 overflow-hidden">
            <button
              onClick={() =>
                setExpandedBuilding(expandedBuilding === building ? null : building)
              }
              className="w-full flex items-center justify-between p-4 hover:bg-gray-50 text-left"
            >
              <div className="flex-grow">
                <h3 className="font-bold text-lafia-navy">{building}</h3>
                <p className="text-sm text-gray-600">{logs.length} logements</p>
              </div>
              <svg
                className={`w-5 h-5 text-lafia-navy transition-transform ${
                  expandedBuilding === building ? 'rotate-180' : ''
                }`}
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>

            {expandedBuilding === building && (
              <div className="divide-y divide-gray-200">
                {logs.map((log) => {
                  const isCompleted = completed.includes(log.lot)
                  return (
                    <button
                      key={log.lot}
                      onClick={() => onSelectLogement(log)}
                      className={`w-full p-4 text-left hover:bg-gray-50 flex items-center justify-between transition-colors ${
                        isCompleted ? 'bg-green-50' : ''
                      }`}
                    >
                      <div className="flex-grow">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-gray-900">
                            Porte {log.porte} - {log.etage}
                          </p>
                          {isCompleted && (
                            <span className="badge badge-success">✓ Signé</span>
                          )}
                          {log.vacant && (
                            <span className="badge badge-warning">Vacant</span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">{log.locataire || 'N/A'}</p>
                        <p className="text-xs text-gray-500">
                          Lot {log.lot} • {log.type} • {log.capacite}L
                        </p>
                      </div>
                      <svg
                        className="w-5 h-5 text-gray-400"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      {filteredBuildings.length === 0 && (
        <div className="card text-center py-8">
          <p className="text-gray-600">Aucun logement trouvé</p>
        </div>
      )}
    </div>
  )
}
