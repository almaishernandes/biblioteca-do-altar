import { Link } from 'react-router-dom'

export function Navbar() {
  return (
    <div
      className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b-2 border-altar-gold px-4 sm:px-6 py-3"
      style={{ background: 'linear-gradient(135deg, #1e5a3a 0%, #b8860b 100%)' }}
    >
      <Link to="/" className="flex items-center gap-2 font-semibold text-sm sm:text-lg min-w-0 text-altar-text">
        <span className="text-xl sm:text-2xl shrink-0">📚</span>
        <span className="truncate">Biblioteca — Servidores do Altar</span>
      </Link>
      <a
        href="https://biblioteca.servidoresnoaltar.com.br/"
        className="shrink-0 rounded-full bg-altar-surface px-3 py-1.5 text-xs sm:text-sm text-altar-text hover:bg-altar-border transition-colors"
      >
        ← Voltar ao site
      </a>
    </div>
  )
}
