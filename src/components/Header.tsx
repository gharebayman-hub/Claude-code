interface HeaderProps {
  currentPage: string
  onNavigate: (page: 'list' | 'form' | 'dashboard') => void
  onSettingsOpen?: () => void
}

export default function Header({ currentPage, onNavigate, onSettingsOpen }: HeaderProps) {
  return (
    <header className="header sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 max-w-4xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <svg
              viewBox="0 0 32 32"
              className="w-10 h-10 fill-current"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect width="32" height="32" rx="4" fill="currentColor" />
              <text
                x="50%"
                y="50%"
                textAnchor="middle"
                dominantBaseline="central"
                className="fill-white font-bold text-xs"
              >
                PV ECS
              </text>
            </svg>
            <div>
              <h1 className="text-xl font-bold">PV ECS LAFIA</h1>
              <p className="text-xs text-blue-100">Opération 0094 - Dimitrov</p>
            </div>
          </div>

          <nav className="flex gap-2 items-center">
            <button
              onClick={() => onNavigate('list')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                currentPage === 'list'
                  ? 'bg-lafia-orange text-white'
                  : 'bg-lafia-blue hover:bg-lafia-orange text-white'
              }`}
            >
              Liste
            </button>
            <button
              onClick={() => onNavigate('dashboard')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                currentPage === 'dashboard'
                  ? 'bg-lafia-orange text-white'
                  : 'bg-lafia-blue hover:bg-lafia-orange text-white'
              }`}
            >
              Tableau de bord
            </button>
            {onSettingsOpen && (
              <button
                onClick={onSettingsOpen}
                className="px-3 py-2 rounded-lg font-medium transition-colors bg-lafia-blue hover:bg-lafia-orange text-white text-xl"
                title="Paramètres"
              >
                ⚙️
              </button>
            )}
          </nav>
        </div>
      </div>
    </header>
  )
}
