import { useEffect, useRef, useState } from 'react'
import { Download, Share2, Copy, BellRing } from 'lucide-react'
import {
  ALTURA,
  LARGURA,
  baixarArquivo,
  carregarMensagem,
  compartilharCard,
  desenharCard,
  gerarArquivo,
  textoDaMensagem,
  type Mensagem,
} from '../lib/bomDia'

const TITULO_LEMBRETE = 'Enviar o Bom dia com o Evangelho'

function proximaData(hora = '070000') {
  const amanha = new Date(Date.now() + 24 * 60 * 60 * 1000)
  const d = amanha.toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' }).replaceAll('-', '')
  return { inicio: `${d}T${hora}`, fim: `${d}T071000` }
}

// Link do Google Agenda com evento diário às 7h (horário de Brasília)
function linkGoogleAgenda(url: string) {
  const { inicio, fim } = proximaData()
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: TITULO_LEMBRETE,
    dates: `${inicio}/${fim}`,
    ctz: 'America/Sao_Paulo',
    recur: 'RRULE:FREQ=DAILY',
    details: `Abra o card de hoje e toque em "Compartilhar no WhatsApp" → sua Lista de transmissão:\n${url}`,
  })
  return `https://calendar.google.com/calendar/render?${params}`
}

// Arquivo .ics para iPhone / outras agendas
function baixarIcs(url: string) {
  const { inicio, fim } = proximaData()
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Biblioteca do Altar//Bom dia//PT',
    'BEGIN:VEVENT',
    `UID:bom-dia-evangelho-${inicio}@biblioteca-do-altar`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
    `DTSTART;TZID=America/Sao_Paulo:${inicio}`,
    `DTEND;TZID=America/Sao_Paulo:${fim}`,
    'RRULE:FREQ=DAILY',
    `SUMMARY:${TITULO_LEMBRETE}`,
    `URL:${url}`,
    `DESCRIPTION:Abra o card de hoje e compartilhe na sua Lista de transmissão: ${url}`,
    'BEGIN:VALARM',
    'TRIGGER:PT0M',
    'ACTION:DISPLAY',
    `DESCRIPTION:${TITULO_LEMBRETE}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  const blob = new Blob([ics], { type: 'text/calendar' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'lembrete-bom-dia.ics'
  a.click()
  URL.revokeObjectURL(a.href)
}

export function MensagemDoDiaPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [msg, setMsg] = useState<Mensagem | null>(null)
  const [erro, setErro] = useState(false)
  const [aviso, setAviso] = useState('')

  useEffect(() => {
    carregarMensagem().then(setMsg).catch(() => setErro(true))
  }, [])

  useEffect(() => {
    if (msg && canvasRef.current) desenharCard(canvasRef.current, msg)
  }, [msg])

  async function baixar() {
    baixarArquivo(await gerarArquivo(canvasRef.current!, msg!))
  }

  async function compartilhar() {
    if (!(await compartilharCard(canvasRef.current!, msg!)))
      setAviso('Imagem baixada. Anexe-a no WhatsApp pelo clipe 📎.')
  }

  async function copiarTexto() {
    if (!msg) return
    await navigator.clipboard.writeText(textoDaMensagem(msg))
    setAviso('Texto copiado!')
  }

  return (
    <div className="px-4 sm:px-6 py-6">
      <h1 className="text-lg font-bold text-altar-gold-light">Bom dia com o Evangelho</h1>
      <p className="text-xs text-altar-muted mb-4">
        Uma mensagem curta, inspirada no Evangelho de hoje, pronta para enviar no WhatsApp.
      </p>

      {erro && (
        <p className="text-sm text-altar-muted">Não foi possível carregar o Evangelho de hoje.</p>
      )}
      {!msg && !erro && <p className="text-sm text-altar-muted">Preparando a mensagem…</p>}

      <canvas
        ref={canvasRef}
        width={LARGURA}
        height={ALTURA}
        className={`w-full rounded-xl shadow-lg ${msg ? '' : 'hidden'}`}
      />

      {msg && (
        <div className="mt-4 grid grid-cols-3 gap-2">
          <button
            onClick={compartilhar}
            className="col-span-3 flex items-center justify-center gap-2 rounded-lg bg-altar-gold px-4 py-3 text-sm font-bold text-altar-bg hover:bg-altar-gold-light"
          >
            <Share2 className="h-4 w-4" /> Compartilhar no WhatsApp
          </button>
          <button
            onClick={baixar}
            className="col-span-1 flex items-center justify-center gap-1 rounded-lg bg-altar-surface px-3 py-2 text-xs font-semibold text-altar-text hover:bg-altar-border"
          >
            <Download className="h-4 w-4" /> Baixar
          </button>
          <button
            onClick={copiarTexto}
            className="col-span-2 flex items-center justify-center gap-1 rounded-lg bg-altar-surface px-3 py-2 text-xs font-semibold text-altar-text hover:bg-altar-border"
          >
            <Copy className="h-4 w-4" /> Copiar só o texto
          </button>
        </div>
      )}
      {aviso && <p className="mt-3 text-xs text-altar-gold-light">{aviso}</p>}

      <div className="mt-6 rounded-xl border border-altar-border bg-altar-surface p-4">
        <h2 className="flex items-center gap-2 text-sm font-bold text-altar-text">
          <BellRing className="h-4 w-4 text-altar-gold" /> Enviar todo dia para seus contatos
        </h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-xs text-altar-muted">
          <li>
            No WhatsApp do celular: <b>⋮ → Nova transmissão</b> (ou <b>Listas → Nova lista</b>) e
            escolha os contatos. Só recebe quem tem o seu número salvo.
          </li>
          <li>Ative abaixo o lembrete diário das 7h na sua agenda.</li>
          <li>
            Quando o lembrete tocar, abra o link, toque em <b>Compartilhar no WhatsApp</b> e escolha
            a sua lista.
          </li>
        </ol>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <a
            href={linkGoogleAgenda(`${window.location.origin}/mensagem-do-dia`)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center rounded-lg bg-white px-3 py-2 text-xs font-bold text-altar-bg hover:bg-gray-100"
          >
            Google Agenda
          </a>
          <button
            onClick={() => baixarIcs(`${window.location.origin}/mensagem-do-dia`)}
            className="flex items-center justify-center rounded-lg bg-white px-3 py-2 text-xs font-bold text-altar-bg hover:bg-gray-100"
          >
            iPhone / outra agenda
          </button>
        </div>
      </div>
    </div>
  )
}
