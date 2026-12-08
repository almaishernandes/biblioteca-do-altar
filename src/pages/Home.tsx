import { useEffect, useState } from 'react'
import type { Livro } from '../data/livros'
import { getLivros } from '../lib/livrosStore'
import { LivroCard } from '../components/LivroCard'
import { IgrejaCatolica } from '../components/IgrejaCatolica'
import { AppsFooter } from '../components/AppsFooter'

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

      <section className="px-4 sm:px-6 py-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {livros.map((livro) => (
            <LivroCard key={livro.slug} livro={livro} />
          ))}
        </div>
      </section>

      <IgrejaCatolica />

      <AppsFooter />
    </div>
  )
}
