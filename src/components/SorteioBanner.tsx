import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, Radio, Ticket, Trophy } from 'lucide-react'
import { faseDoSorteio, formatarDataHora, getSorteio, type Sorteio } from '../lib/sorteioStore'

export function SorteioBanner() {
  const [s, setS] = useState<Sorteio | null>(null)

  useEffect(() => {
    getSorteio().then(setS)
  }, [])

  if (!s || !s.mostrarNaInicial) return null

  const fase = faseDoSorteio(s)
  const linha =
    fase === 'resultado'
      ? `Número sorteado: ${s.numeroSorteado}${s.ganhador.trim() ? ` — ${s.ganhador}` : ''}`
      : fase === 'ao-vivo'
        ? 'Ao vivo agora: toque para assistir'
        : fase === 'antes'
          ? formatarDataHora(s.dataHora)
          : 'Transmissão ao vivo e gravação aqui no app'

  return (
    <Link
      to="/sorteio"
      className="mb-6 flex items-center gap-3 rounded-xl p-4 text-white hover:opacity-95 transition-opacity"
      style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #b45309 100%)' }}
    >
      {s.fotoUrl ? (
        <img src={s.fotoUrl} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
      ) : (
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-white/15">
          {fase === 'resultado' ? <Trophy className="h-7 w-7" /> : <Ticket className="h-7 w-7" />}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-extrabold leading-tight">{s.titulo}</p>
        <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold opacity-95 first-letter:uppercase">
          {fase === 'ao-vivo' && (
            <span className="inline-flex items-center gap-1 rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-extrabold">
              <Radio className="h-3 w-3" /> AO VIVO
            </span>
          )}
          <span className="first-letter:uppercase">{linha}</span>
        </p>
      </div>
      <ChevronRight className="h-5 w-5 shrink-0 opacity-80" />
    </Link>
  )
}
