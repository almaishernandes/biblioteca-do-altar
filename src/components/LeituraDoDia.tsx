import { useEffect, useState } from 'react'

interface Trecho {
  referencia: string
  titulo?: string
  texto: string
  refrao?: string
}

interface LiturgiaDiaria {
  data: string
  liturgia: string
  cor: string
  leituras: {
    primeiraLeitura: Trecho[]
    salmo: Trecho[]
    segundaLeitura: Trecho[]
    evangelho: Trecho[]
  }
}

export function LeituraDoDia() {
  const [dados, setDados] = useState<LiturgiaDiaria | null>(null)
  const [erro, setErro] = useState(false)
  const [aberto, setAberto] = useState<'primeira' | 'salmo' | 'evangelho'>('evangelho')

  useEffect(() => {
    fetch('https://liturgia.up.railway.app/v2/?format=json')
      .then((r) => {
        if (!r.ok) throw new Error('falha')
        return r.json()
      })
      .then(setDados)
      .catch(() => setErro(true))
  }, [])

  if (erro) {
    return (
      <div className="mb-8 rounded-xl border border-altar-border bg-altar-surface p-4 flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-sm font-bold text-altar-text">Leituras do dia</h2>
          <p className="text-xs text-altar-muted">Liturgia diária — CNBB</p>
        </div>
        <a
          href="https://www.cnbb.org.br/liturgia-diaria/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-semibold text-altar-bg bg-altar-gold px-4 py-2 rounded-lg hover:bg-altar-gold-light transition-colors"
        >
          Ver de hoje →
        </a>
      </div>
    )
  }

  if (!dados) {
    return (
      <div className="mb-8 rounded-xl border border-altar-border bg-altar-surface p-4 text-sm text-altar-muted">
        Carregando leituras do dia…
      </div>
    )
  }

  const [primeira] = dados.leituras.primeiraLeitura
  const [salmo] = dados.leituras.salmo
  const [evangelho] = dados.leituras.evangelho

  const abas: { id: 'primeira' | 'salmo' | 'evangelho'; label: string; trecho?: Trecho }[] = [
    { id: 'primeira', label: '1ª Leitura', trecho: primeira },
    { id: 'salmo', label: 'Salmo', trecho: salmo },
    { id: 'evangelho', label: 'Evangelho', trecho: evangelho },
  ]

  const trechoAtivo = abas.find((a) => a.id === aberto)?.trecho

  return (
    <div className="mb-8 rounded-xl border border-altar-border bg-altar-surface p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
        <div>
          <h2 className="text-sm font-bold text-altar-gold-light">Leituras do dia</h2>
          <p className="text-xs text-altar-muted">
            {dados.data} · {dados.liturgia}
          </p>
        </div>
        <a
          href="https://www.cnbb.org.br/liturgia-diaria/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-semibold text-altar-text underline hover:text-altar-gold-light"
        >
          Ver completo na CNBB →
        </a>
      </div>

      <div className="flex gap-2 mb-3">
        {abas.map((aba) => (
          <button
            key={aba.id}
            onClick={() => setAberto(aba.id)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              aberto === aba.id
                ? 'bg-altar-gold text-altar-bg'
                : 'bg-altar-bg-soft text-altar-muted hover:bg-altar-border'
            }`}
          >
            {aba.label}
          </button>
        ))}
      </div>

      {trechoAtivo && (
        <div>
          <p className="text-xs font-semibold text-altar-muted mb-1">{trechoAtivo.referencia}</p>
          {trechoAtivo.refrao && (
            <p className="text-sm italic text-altar-gold-light mb-2">{trechoAtivo.refrao}</p>
          )}
          <p className="text-sm text-altar-text whitespace-pre-line leading-relaxed max-h-56 overflow-y-auto">
            {trechoAtivo.texto}
          </p>
        </div>
      )}
    </div>
  )
}
