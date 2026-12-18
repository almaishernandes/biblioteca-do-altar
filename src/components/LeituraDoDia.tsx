import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { BomDiaDoDia } from './BomDiaDoDia'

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

// A API cola o número do versículo na primeira palavra ("19José, seu marido…").
// Separa o texto para que cada versículo (ou estrofe do salmo) comece um parágrafo,
// com o número na frente.
function separarVersiculos(texto: string) {
  return texto
    .split(/\n+/)
    .flatMap((linha) => linha.split(/(?:^|\s+)(?=\d{1,3}[“"″‘'A-Za-zÀ-ÿ])/))
    .map((parte) => parte.trim())
    .filter(Boolean)
    .map((parte) => {
      const m = parte.match(/^(\d{1,3})(?=[“"″‘'A-Za-zÀ-ÿ])/)
      return m ? { numero: m[1], texto: parte.slice(m[1].length) } : { numero: '', texto: parte }
    })
}

type AbaId = 'primeira' | 'salmo' | 'evangelho'

const gradientes = [
  'linear-gradient(135deg, #7c2d12 0%, #d97706 100%)',
  'linear-gradient(135deg, #3b0764 0%, #7c3aed 100%)',
  'linear-gradient(135deg, #7f1d1d 0%, #be123c 100%)',
]

export function LeituraDoDia() {
  const [dados, setDados] = useState<LiturgiaDiaria | null>(null)
  const [erro, setErro] = useState(false)
  const [aberto, setAberto] = useState<AbaId | null>(null)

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
      <div className="mb-6 rounded-xl border border-altar-border bg-altar-surface p-4 flex items-center justify-between gap-4 flex-wrap">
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
      <div className="mb-6 rounded-xl border border-altar-border bg-altar-surface p-4 text-sm text-altar-muted">
        Carregando leituras do dia…
      </div>
    )
  }

  const [primeira] = dados.leituras.primeiraLeitura
  const [salmo] = dados.leituras.salmo
  const [evangelho] = dados.leituras.evangelho

  const abas: { id: AbaId; label: string; trecho?: Trecho }[] = [
    { id: 'primeira', label: '1ª Leitura', trecho: primeira },
    { id: 'salmo', label: 'Salmo', trecho: salmo },
    { id: 'evangelho', label: 'Evangelho', trecho: evangelho },
  ]

  const trechoAtivo = abas.find((a) => a.id === aberto)?.trecho

  return (
    <div className="mb-6 rounded-xl border border-altar-border bg-gray-200 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
        <div>
          <h2 className="text-sm font-bold text-altar-bg">Leituras do dia</h2>
          <p className="text-xs text-gray-600">
            {dados.data} · {dados.liturgia}
          </p>
        </div>
        <a
          href="https://www.cnbb.org.br/liturgia-diaria/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-semibold text-altar-bg underline hover:text-altar-gold"
        >
          Calendário Completo da CNBB →
        </a>
      </div>

      <div className="flex gap-2">
        {abas.map((aba, i) => (
          <button
            key={aba.id}
            onClick={() => setAberto(aba.id)}
            style={{ background: gradientes[i] }}
            className="flex-1 rounded-full px-3 py-2 text-xs font-bold text-white hover:opacity-90 transition-opacity"
          >
            {aba.label}
          </button>
        ))}
      </div>

      <BomDiaDoDia />

      {aberto && trechoAtivo && (
        <div className="fixed inset-0 z-50 flex justify-center bg-black">
          <div className="flex h-dvh w-full max-w-[480px] flex-col bg-altar-bg">
            <div className="flex items-center justify-between gap-3 border-b-2 border-altar-gold px-4 py-3 shrink-0">
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-altar-gold-light truncate">
                  Leituras do dia
                </h2>
                <p className="text-xs text-altar-muted truncate">
                  {dados.data} · {dados.liturgia}
                </p>
              </div>
              <button
                onClick={() => setAberto(null)}
                aria-label="Fechar"
                className="shrink-0 flex h-8 w-8 items-center justify-center rounded-full bg-altar-surface text-altar-text hover:bg-altar-border"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex gap-2 px-4 py-3 shrink-0">
              {abas.map((aba, i) => (
                <button
                  key={aba.id}
                  onClick={() => setAberto(aba.id)}
                  style={{ background: gradientes[i], opacity: aberto === aba.id ? 1 : 0.55 }}
                  className="flex-1 rounded-full px-3 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90"
                >
                  {aba.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto px-4 pb-8">
              <p className="text-xs font-semibold text-altar-muted mb-1">
                {trechoAtivo.referencia}
              </p>
              {trechoAtivo.titulo && (
                <p className="text-xs text-altar-muted mb-2">{trechoAtivo.titulo}</p>
              )}
              {trechoAtivo.refrao && (
                <p className="text-base italic text-altar-gold-light mb-3">
                  {trechoAtivo.refrao}
                </p>
              )}
              <div className="space-y-2 text-base text-altar-text leading-relaxed">
                {separarVersiculos(trechoAtivo.texto).map((v, i) => (
                  <p key={i} className="whitespace-pre-line">
                    {v.numero && (
                      <sup className="mr-1 text-xs font-bold text-altar-gold">{v.numero}</sup>
                    )}
                    {v.texto}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
