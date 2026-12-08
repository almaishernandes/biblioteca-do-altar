import noticiasDestaque from '../data/noticiasDestaque.json'

export function DestaquesIA() {
  const { destaques, geradoEm } = noticiasDestaque as {
    destaques: { titulo: string; link: string; fonte: string; data: string; motivo: string }[]
    geradoEm: string | null
  }

  if (destaques.length === 0) return null

  return (
    <div className="mb-10">
      <div className="flex items-baseline justify-between mb-1">
        <h2 className="text-lg font-bold text-altar-gold-light">
          🤖 Selecionado pela IA para os Servidores do Altar
        </h2>
      </div>
      {geradoEm && (
        <p className="text-xs text-altar-muted mb-3">
          Atualizado em {new Date(geradoEm).toLocaleDateString('pt-BR')}
        </p>
      )}
      <ul className="space-y-3">
        {destaques.map((item) => (
          <li key={item.link}>
            <a
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="group block rounded-xl border border-altar-border bg-altar-surface p-4 hover:bg-altar-bg-soft transition-colors"
            >
              <h3 className="text-sm font-semibold text-altar-text group-hover:text-altar-gold-light leading-snug">
                {item.titulo}
              </h3>
              <p className="text-xs text-altar-gold-light mt-1 italic">{item.motivo}</p>
              <p className="text-xs text-altar-muted mt-1">
                {item.fonte} · {new Date(item.data).toLocaleDateString('pt-BR')}
              </p>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
