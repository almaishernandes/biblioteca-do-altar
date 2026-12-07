import { Link } from 'react-router-dom'

export function Navbar() {
  return (
    <header className="bg-[#5c1220] text-white sticky top-0 z-50 shadow-md">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2 font-semibold text-sm sm:text-lg min-w-0">
          <span className="text-xl sm:text-2xl shrink-0">📚</span>
          <span className="truncate">Biblioteca — Servidores do Altar</span>
        </Link>
        <a
          href="https://biblioteca.servidoresnoaltar.com.br/"
          className="text-xs sm:text-sm text-amber-100 hover:text-white transition-colors shrink-0"
        >
          ← Voltar ao site
        </a>
      </div>
    </header>
  )
}
