import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Globe } from 'lucide-react'
import type { Livro } from '../data/livros'
import { getLivros } from '../lib/livrosStore'
import { LivroCard } from '../components/LivroCard'

export function Home() {
  const [livros, setLivros] = useState<Livro[]>([])

  useEffect(() => {
    getLivros().then(setLivros)
  }, [])

  return (
    <div>
      <section
        className="text-altar-text text-center px-4 sm:px-6 py-5 sm:py-6 border-b-2 border-altar-gold"
        style={{ background: 'linear-gradient(135deg, #1e5a3a 0%, #b8860b 100%)' }}
      >
        <h1 className="text-xl sm:text-2xl font-bold mb-1">Biblioteca de Livros</h1>
        <p className="max-w-xl mx-auto text-altar-text/90 text-sm">
          Guias, manuais e materiais de consulta para os Servidores do Altar.
        </p>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {livros.map((livro) => (
            <LivroCard key={livro.slug} livro={livro} />
          ))}
        </div>

        <Link
          to="/igreja-catolica"
          className="mt-6 flex items-center gap-3 rounded-xl border border-altar-border bg-altar-surface p-4 hover:bg-altar-bg-soft transition-colors"
        >
          <Globe className="h-6 w-6 shrink-0 text-altar-gold-light" strokeWidth={1.5} />
          <div>
            <h3 className="text-sm font-semibold text-altar-text">A Igreja Católica</h3>
            <p className="text-xs text-altar-muted">
              Notícias, liturgia diária, rádios, TVs e cursos de formação católica.
            </p>
          </div>
        </Link>
      </section>
    </div>
  )
}
