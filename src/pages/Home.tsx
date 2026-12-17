import { useEffect, useState } from 'react'
import type { Livro } from '../data/livros'
import { getLivros } from '../lib/livrosStore'
import { LivroCard } from '../components/LivroCard'
import { LeituraDoDia } from '../components/LeituraDoDia'
import { AppsFooter } from '../components/AppsFooter'
import { SorteioBanner } from '../components/SorteioBanner'

export function Home() {
  const [livros, setLivros] = useState<Livro[]>([])

  useEffect(() => {
    getLivros().then(setLivros)
  }, [])

  return (
    <div>
      <section className="px-4 sm:px-6 pt-6">
        <AppsFooter />
        <SorteioBanner />
        <LeituraDoDia />
      </section>

      <section className="px-4 sm:px-6 pb-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {livros.map((livro) => (
            <LivroCard key={livro.slug} livro={livro} />
          ))}
        </div>
      </section>
    </div>
  )
}
