import { useEffect, useState } from 'react'
import type { Livro } from '../data/livros'
import { getLivros } from '../lib/livrosStore'
import { LivroCard } from '../components/LivroCard'
import { LeituraDoDia } from '../components/LeituraDoDia'
import { AppsFooter } from '../components/AppsFooter'
import { Atualidades } from '../components/Atualidades'

export function Home() {
  const [livros, setLivros] = useState<Livro[]>([])

  useEffect(() => {
    getLivros().then(setLivros)
  }, [])

  return (
    <div>
      <section id="inicio" className="px-4 sm:px-6 pt-6 pb-2 scroll-mt-16">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {livros.map((livro) => (
            <LivroCard key={livro.slug} livro={livro} />
          ))}
        </div>
      </section>

      <section className="px-4 sm:px-6 py-6">
        <LeituraDoDia />
      </section>

      <AppsFooter />

      <Atualidades />
    </div>
  )
}
