import { useState, useMemo, useEffect } from 'react'
import logements from '../data/logements.json'
import { Logement } from '../types'
import { storage } from '../lib/storage'

export default function AdminDashboard() {
  const [completed, setCompleted] = useState<string[]>([])
  const logementsList: Logement[] = logements

  useEffect(() => {
    const timer = setInterval(() => {
      setCompleted(storage.getCompleted())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    setCompleted(storage.getCompleted())
  }, [])

  const stats = storage.getCompletionStats(logementsList.length)

  const logementsByStatus = useMemo(() => {
    return logementsList.map(log => ({
      ...log,
      status: completed.includes(log.lot) ? ('completed' as const) : ('pending' as const),
    }))
  }, [completed, logementsList])

  const groupedByBuilding = useMemo(() => {
    const grouped = new Map<string, typeof logementsByStatus>()
    logementsByStatus.forEach(log => {
      if (!grouped.has(log.adresse)) {
        grouped.set(log.adresse, [])
      }
      grouped.get(log.adresse)!.push(log)
    })
    return Array.from(grouped.entries()).sort((a, b) => a[0].localeCompare(b[0]))
  }, [logementsByStatus])

  const handleExportCSV = () => {
    const rows = [
      ['Lot', 'Adresse', 'Porte', 'Locataire', 'Statut'],
      ...logementsByStatus.map(log => [
        log.lot,
        log.adresse,
        log.porte,
        log.locataire || 'Vacant',
        log.status === 'completed' ? 'Signé' : 'En attente',
      ]),
    ]

    const csv = rows.map(row => row.map(cell => `"${cell}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `Suivi_PV_${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4">
      {/* Statistiques principales */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card text-center">
          <p className="text-3xl font-bold text-green-600">{stats.completed}</p>
          <p className="text-sm text-gray-600">PV Signés</p>
        </div>
        <div className="card text-center">
          <p className="text-3xl font-bold text-yellow-600">{stats.remaining}</p>
          <p className="text-sm text-gray-600">En attente</p>
        </div>
        <div className="card text-center">
          <p className="text-3xl font-bold text-lafia-navy">{stats.percentage}%</p>
          <p className="text-sm text-gray-600">Progression</p>
        </div>
        <div className="card">
          <p className="text-xs font-bold text-gray-700 mb-2">Capacité Totale</p>
          <p className="text-sm text-gray-600">
            {logementsList.reduce((acc, l) => acc + parseInt(l.capacite), 0)} L
          </p>
        </div>
      </div>

      {/* Barre de progression */}
      <div className="card">
        <div className="flex justify-between mb-2">
          <span className="font-bold text-sm text-gray-700">Progression globale</span>
          <span className="text-sm font-bold text-lafia-navy">{stats.percentage}%</span>
        </div>
        <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-green-400 to-green-600 transition-all duration-500"
            style={{ width: `${stats.percentage}%` }}
          />
        </div>
      </div>

      {/* Boutons d'action */}
      <div className="card flex gap-2 flex-wrap">
        <button
          onClick={handleExportCSV}
          className="btn-primary"
        >
          📊 Exporter en CSV
        </button>
        <button
          onClick={() => {
            storage.clearAll()
            setCompleted([])
            window.location.reload()
          }}
          className="btn-danger"
        >
          🗑️ Réinitialiser tous les PV
        </button>
      </div>

      {/* Liste par bâtiment */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-lafia-navy">État par bâtiment</h2>

        {groupedByBuilding.map(([building, logs]) => {
          const buildingCompleted = logs.filter(l => l.status === 'completed').length
          const buildingTotal = logs.length
          const buildingPercent = Math.round((buildingCompleted / buildingTotal) * 100)

          return (
            <div key={building} className="card">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-gray-900">{building}</h3>
                <div className="text-sm text-gray-600">
                  {buildingCompleted}/{buildingTotal} ({buildingPercent}%)
                </div>
              </div>

              <div className="mb-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-500 transition-all duration-300"
                  style={{ width: `${buildingPercent}%` }}
                />
              </div>

              {/* Logements du bâtiment */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2 text-sm">
                {logs.map(log => (
                  <div
                    key={log.lot}
                    className={`p-2 rounded border ${
                      log.status === 'completed'
                        ? 'border-green-200 bg-green-50'
                        : 'border-yellow-200 bg-yellow-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-900">
                        Porte {log.porte}
                      </span>
                      <span
                        className={`text-xs font-bold px-2 py-1 rounded ${
                          log.status === 'completed'
                            ? 'bg-green-600 text-white'
                            : 'bg-yellow-600 text-white'
                        }`}
                      >
                        {log.status === 'completed' ? '✓' : '○'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600">{log.locataire || 'Vacant'}</p>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {/* Légende */}
      <div className="card text-sm text-gray-600">
        <p className="font-bold mb-2">Légende</p>
        <ul className="space-y-1">
          <li>
            <span className="inline-block w-4 h-4 bg-green-500 rounded mr-2" />
            PV signé et prêt pour téléchargement/synchronisation
          </li>
          <li>
            <span className="inline-block w-4 h-4 bg-yellow-500 rounded mr-2" />
            PV en cours de remplissage
          </li>
          <li>
            <span className="inline-block w-4 h-4 bg-red-500 rounded mr-2" />
            Erreur ou besoin d'action
          </li>
        </ul>
      </div>
    </div>
  )
}
