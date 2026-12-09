import { LinkListSection } from '../components/LinkListSection'
import { santuarioEmDestaque, santuariosBrasil, santuariosMundo } from '../data/santuarios'

export function SantuariosPage() {
  return (
    <section className="px-4 sm:px-6 py-8">
      <h2 className="text-xl font-bold text-altar-text mb-6">Santuários</h2>

      <a
        href={santuarioEmDestaque.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mb-8 flex items-center gap-4 rounded-2xl border-2 border-altar-gold bg-altar-surface p-4 hover:bg-altar-bg-soft transition-colors"
      >
        <span className="text-3xl shrink-0">{santuarioEmDestaque.icone}</span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-altar-gold-light mb-0.5">
            Em destaque
          </p>
          <h3 className="text-base font-bold text-altar-text">{santuarioEmDestaque.nome}</h3>
          <p className="text-xs text-altar-muted">{santuarioEmDestaque.descricao}</p>
        </div>
      </a>

      <LinkListSection titulo="Santuários no Brasil" links={santuariosBrasil} />

      <LinkListSection titulo="Santuários no mundo" links={santuariosMundo} />
    </section>
  )
}
