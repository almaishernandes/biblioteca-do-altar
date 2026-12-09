const apps = [
  {
    nome: 'Altares',
    url: 'https://altares.servidoresnoaltar.com.br',
    gradiente: 'linear-gradient(135deg, #7c2d12 0%, #d97706 100%)',
  },
  {
    nome: 'DSA',
    url: 'https://dsa.servidoresnoaltar.com.br',
    gradiente: 'linear-gradient(135deg, #3b0764 0%, #7c3aed 100%)',
  },
  {
    nome: 'Zelus Domus',
    url: 'https://zelusdomus.servidoresnoaltar.com.br',
    gradiente: 'linear-gradient(135deg, #7f1d1d 0%, #be123c 100%)',
  },
]

export function AppsFooter() {
  return (
    <footer className="px-4 sm:px-6 pb-8 pt-4 border-t border-altar-border">
      <p className="text-xs font-semibold uppercase tracking-wide text-altar-muted mb-3">
        Outros apps dos Servidores do Altar
      </p>
      <div className="grid grid-cols-3 gap-3">
        {apps.map((app) => (
          <a
            key={app.nome}
            href={app.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center text-center rounded-xl p-3 hover:opacity-90 transition-opacity"
            style={{ background: app.gradiente }}
          >
            <p className="text-sm font-bold text-white">{app.nome}</p>
          </a>
        ))}
      </div>
    </footer>
  )
}
