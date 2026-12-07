import { Link } from 'react-router-dom'
import type { Livro } from '../data/livros'

export function LivroCard({ livro }: { livro: Livro }) {
  const content = (
    <div className="group h-full rounded-2xl border border-[#e6d9c3] bg-white shadow-sm hover:shadow-md transition-shadow flex flex-col overflow-hidden">
      <div className="relative aspect-video w-full bg-[#f3e9db] shrink-0">
        {livro.capaUrl ? (
          <img
            src={livro.capaUrl}
            alt={`Capa de ${livro.titulo}`}
            className="absolute inset-0 h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-4xl">
            {livro.icone}
          </span>
        )}
        {!livro.disponivel && (
          <span className="absolute top-2 right-2 text-xs font-medium bg-[#f3e9db] text-[#5c1220] px-2 py-1 rounded-full shadow">
            Em breve
          </span>
        )}
      </div>
      <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#b8860b] mb-1">
            {livro.categoria}
          </p>
          <h3 className="text-sm sm:text-base font-bold text-[#5c1220] mb-1 leading-snug">
            {livro.titulo}
          </h3>
          <p className="text-xs sm:text-sm text-gray-600 mb-3 line-clamp-2">
            {livro.descricaoCurta}
          </p>
        </div>
        <span className="text-sm font-semibold text-[#5c1220] group-hover:underline">
          {livro.disponivel ? 'Ler →' : 'Em preparação'}
        </span>
      </div>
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
