export default function Footer() {
  return (
    <footer className="footer no-print">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <h3 className="font-bold mb-2">LAFIA SASU</h3>
            <p className="text-sm text-blue-100">
              97 rue des frères Lumières<br />
              93330 Neuilly-sur-Marne
            </p>
          </div>
          <div>
            <h3 className="font-bold mb-2">Opération</h3>
            <p className="text-sm text-blue-100">
              0094 - Remplacement ECS<br />
              Résidence Georges Dimitrov, Bobigny (93)
            </p>
          </div>
          <div>
            <h3 className="font-bold mb-2">Contact</h3>
            <p className="text-sm text-blue-100">
              Ayman GHAREB<br />
              ayman.ghareb@groupelafia.com
            </p>
          </div>
        </div>
        <div className="border-t border-blue-400 pt-4 text-center text-sm text-blue-100">
          <p>
            Les garanties découlant des articles 1792, 1792-2 et 1792-3 du Code Civil courent à
            compter de la signature du PV.
          </p>
          <p className="mt-2">
            © 2026 LAFIA SASU - Groupe LAFIA
          </p>
        </div>
      </div>
    </footer>
  )
}
