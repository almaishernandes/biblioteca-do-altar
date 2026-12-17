import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CalendarClock, MapPin, Radio, Share2, Ticket, Trophy, Video } from 'lucide-react'
import {
  faseDoSorteio,
  formatarDataHora,
  getSorteio,
  sorteioPadrao,
  youtubeId,
  type Sorteio,
} from '../lib/sorteioStore'

const GRADIENTE = 'linear-gradient(135deg, #1e3a8a 0%, #b45309 100%)'

function contagem(alvo: number, agora: number) {
  const s = Math.max(0, Math.floor((alvo - agora) / 1000))
  return {
    dias: Math.floor(s / 86400),
    horas: Math.floor((s % 86400) / 3600),
    min: Math.floor((s % 3600) / 60),
    seg: s % 60,
  }
}

function textoWhatsApp(s: Sorteio, link: string): string {
  const fase = faseDoSorteio(s)
  if (fase === 'resultado') {
    const quem = s.ganhador.trim() ? ` — ${s.ganhador.trim()}` : ''
    return `🎟️ *Resultado: ${s.titulo}*\n\nNúmero sorteado: *${s.numeroSorteado.trim()}*${quem}\n\nAssista à gravação do sorteio:\n${link}`
  }
  const quando = s.dataHora ? `\n📅 ${formatarDataHora(s.dataHora)}` : ''
  const onde = s.local.trim() ? `\n📍 ${s.local.trim()}` : ''
  return `🎟️ *${s.titulo}*${quando}${onde}\n\nO sorteio será na urna, transmitido ao vivo. Confira seu número e assista aqui:\n${link}`
}

export function SorteioPage() {
  const [sorteio, setSorteio] = useState<Sorteio | null>(null)
  const [agora, setAgora] = useState(() => Date.now())

  useEffect(() => {
    let ativo = true
    const carregar = () => getSorteio().then((s) => ativo && setSorteio(s))
    carregar()
    // Atualiza sozinho: quando o admin cola o link ou o resultado, a página muda sem recarregar.
    const busca = setInterval(carregar, 30_000)
    const relogio = setInterval(() => setAgora(Date.now()), 1000)
    return () => {
      ativo = false
      clearInterval(busca)
      clearInterval(relogio)
    }
  }, [])

  const s = sorteio ?? sorteioPadrao
  const fase = faseDoSorteio(s, agora)
  const videoId = youtubeId(s.youtubeUrl)
  const link = `${window.location.origin}/sorteio`
  const c = s.dataHora ? contagem(new Date(s.dataHora).getTime(), agora) : null

  async function compartilhar() {
    const texto = textoWhatsApp(s, link)
    if (navigator.share) {
      try {
        await navigator.share({ text: texto })
        return
      } catch {
        // cancelado ou não suportado: cai no link do WhatsApp
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, '_blank', 'noopener')
  }

  return (
    <div className="pb-10">
      <div className="px-4 sm:px-6 pt-4">
        <Link to="/" className="inline-flex items-center gap-1 text-xs text-altar-muted hover:text-altar-text">
          <ArrowLeft className="h-4 w-4" /> Início
        </Link>
      </div>

      <section className="px-4 sm:px-6 pt-3">
        <div className="rounded-2xl p-5 text-white" style={{ background: GRADIENTE }}>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide opacity-90">
            <Ticket className="h-4 w-4" /> Sorteio
          </p>
          <h1 className="mt-1 text-2xl font-extrabold leading-tight">{s.titulo}</h1>
          {s.dataHora && (
            <p className="mt-3 flex items-center gap-2 text-sm font-semibold">
              <CalendarClock className="h-4 w-4 shrink-0" />
              <span className="first-letter:uppercase">{formatarDataHora(s.dataHora)}</span>
            </p>
          )}
          {s.local.trim() && (
            <p className="mt-1 flex items-center gap-2 text-sm">
              <MapPin className="h-4 w-4 shrink-0" /> {s.local}
            </p>
          )}
        </div>
      </section>

      {fase === 'resultado' && (
        <section className="px-4 sm:px-6 pt-5">
          <div className="rounded-2xl border-2 border-amber-400 bg-altar-surface p-5 text-center">
            <p className="flex items-center justify-center gap-2 text-sm font-bold text-amber-300">
              <Trophy className="h-5 w-5" /> Número sorteado
            </p>
            <p className="mt-1 text-7xl font-extrabold tabular-nums text-white">{s.numeroSorteado}</p>
            {s.ganhador.trim() && <p className="mt-2 text-xl font-bold">{s.ganhador}</p>}
            <p className="mt-2 text-xs text-altar-muted">Parabéns! Obrigado a todos que colaboraram.</p>
          </div>
        </section>
      )}

      {fase === 'antes' && c && (
        <section className="px-4 sm:px-6 pt-5">
          <p className="mb-2 text-center text-xs font-semibold text-altar-muted">O sorteio começa em</p>
          <div className="grid grid-cols-4 gap-2">
            {[
              [c.dias, 'dias'],
              [c.horas, 'horas'],
              [c.min, 'min'],
              [c.seg, 'seg'],
            ].map(([v, l]) => (
              <div key={l} className="rounded-xl bg-altar-surface py-3 text-center">
                <p className="text-3xl font-extrabold tabular-nums">{String(v).padStart(2, '0')}</p>
                <p className="text-xs text-altar-muted">{l}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="px-4 sm:px-6 pt-5">
        <h2 className="mb-2 flex items-center gap-2 text-sm font-bold">
          {fase === 'resultado' ? (
            <>
              <Video className="h-4 w-4 text-altar-gold" /> Gravação do sorteio
            </>
          ) : fase === 'ao-vivo' ? (
            <>
              <span className="flex items-center gap-1 rounded bg-red-600 px-2 py-0.5 text-xs font-extrabold text-white">
                <Radio className="h-3.5 w-3.5" /> AO VIVO
              </span>
              Transmissão do sorteio
            </>
          ) : (
            <>
              <Video className="h-4 w-4 text-altar-gold" /> Transmissão ao vivo
            </>
          )}
        </h2>
        {videoId ? (
          <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
            <iframe
              className="h-full w-full"
              src={`https://www.youtube.com/embed/${videoId}?rel=0&playsinline=1`}
              title={`Transmissão: ${s.titulo}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        ) : (
          <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-altar-border bg-altar-bg-soft p-4 text-center">
            <Video className="h-8 w-8 text-altar-muted" />
            <p className="text-sm font-semibold">O vídeo aparece aqui na hora do sorteio</p>
            <p className="text-xs text-altar-muted">
              Esta página se atualiza sozinha. Depois, a gravação fica disponível aqui.
            </p>
          </div>
        )}
        {videoId && (
          <a
            href={`https://www.youtube.com/watch?v=${videoId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-block text-xs text-altar-muted underline hover:text-altar-text"
          >
            Abrir no YouTube
          </a>
        )}
      </section>

      <section className="px-4 sm:px-6 pt-5">
        <button
          onClick={compartilhar}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] py-3 text-sm font-bold text-black hover:opacity-90"
        >
          <Share2 className="h-4 w-4" />
          {fase === 'resultado' ? 'Enviar o resultado no WhatsApp' : 'Convidar pelo WhatsApp'}
        </button>
      </section>

      {s.fotoUrl && (
        <section className="px-4 sm:px-6 pt-6">
          <h2 className="mb-2 text-sm font-bold">O prêmio</h2>
          <img
            src={s.fotoUrl}
            alt={`Prêmio: ${s.titulo}`}
            className="w-full rounded-2xl border border-altar-border object-cover"
          />
        </section>
      )}

      {s.descricao.trim() && (
        <section className="px-4 sm:px-6 pt-5">
          <p className="whitespace-pre-line text-sm leading-relaxed text-altar-muted">{s.descricao}</p>
        </section>
      )}
    </div>
  )
}
