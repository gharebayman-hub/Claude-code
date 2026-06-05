import { useState } from 'react'
import logements from './data/logements.json'
import { Logement } from './types'
import Header from './components/Header'
import Footer from './components/Footer'
import LogementList from './components/LogementList'
import FormPV from './components/FormPV'
import SettingsModal from './components/SettingsModal'

type PageType = 'list' | 'form' | 'dashboard'

function App() {
  const [currentPage, setCurrentPage] = useState<PageType>('list')
  const [selectedLogement, setSelectedLogement] = useState<Logement | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const logementTyped: Logement[] = logements

  const handleSelectLogement = (logement: Logement) => {
    setSelectedLogement(logement)
    setCurrentPage('form')
  }

  const handleBackToList = () => {
    setSelectedLogement(null)
    setCurrentPage('list')
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        onSettingsOpen={() => setSettingsOpen(true)}
      />

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />

      <main className="flex-grow container mx-auto px-4 py-8 max-w-4xl">
        {currentPage === 'list' && (
          <LogementList
            logements={logementTyped}
            onSelectLogement={handleSelectLogement}
          />
        )}

        {currentPage === 'form' && selectedLogement && (
          <FormPV
            logement={selectedLogement}
            onBack={handleBackToList}
          />
        )}

        {currentPage === 'dashboard' && (
          <div className="card">
            <h1 className="text-2xl font-bold text-lafia-navy mb-4">Tableau de bord</h1>
            <p className="text-gray-600">En développement...</p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}

export default App
