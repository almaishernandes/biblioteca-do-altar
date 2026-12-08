import { Link } from 'react-router-dom'
import type { Livro } from '../data/livros'
import { getGradientForSeed } from '../lib/gradients'

export function LivroCard({ livro }: { livro: Livro }) {
  const content = (
    <div className="group rounded-xl bg-altar-surface p-3 shadow-md transition-all duration-200 hover:-translate-y-1 hover:bg-altar-border hover:shadow-xl">
      <div
        className="relative mb-3 aspect-square overflow-hidden rounded-lg"
        style={{ background: getGradientForSeed(livro.slug) }}
      >
        {livro.capaUrl ? (
          <img
            src={livro.capaUrl}
            alt={`Capa de ${livro.titulo}`}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-4xl">
            {livro.icone}
          </span>
        )}
        {!livro.disponivel && (
          <span className="absolute top-2 right-2 text-[10px] font-medium bg-altar-bg/80 text-altar-text px-2 py-1 rounded-full">
            Em breve
          </span>
        )}
      </div>
      <p className="text-[10px] font-semibold uppercase tracking-wide text-altar-gold-light mb-0.5 truncate">
        {livro.categoria}
      </p>
      <p className="truncate text-sm font-semibold text-altar-text">{livro.titulo}</p>
      <p className="text-xs text-altar-muted mt-0.5 group-hover:text-altar-gold-light">
        {livro.disponivel ? 'Ler →' : 'Em preparação'}
      </p>
    </div>
  )

  if (!livro.disponivel) return content

  if (livro.externalUrl) {
    return (
      <a href={livro.externalUrl} target="_blank" rel="noopener noreferrer">
        {content}
      </a>
    )
  }

  return <Link to={`/livros/${livro.slug}`}>{content}</Link>
}
