import { useEffect, useRef, useState } from 'react'
import { Download, Share2, Copy } from 'lucide-react'
import mensagemSalva from '../data/mensagemEvangelho.json'

interface Mensagem {
  data: string
  liturgia: string
  cor: string
  referencia: string
  mensagem: string
  versiculo: string
}

const LARGURA = 1080
const ALTURA = 1350

const DIAS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado']

// Fundo do card conforme a cor litúrgica do dia: [topo, base, cor do texto de destaque]
const PALETAS: Record<string, [string, string, string]> = {
  roxo: ['#f3e8ff', '#c4b5fd', '#4c1d95'],
  verde: ['#ecfdf5', '#a7f3d0', '#14532d'],
  branco: ['#fffbeb', '#fde68a', '#78350f'],
  vermelho: ['#fff1f2', '#fecdd3', '#881337'],
  rosa: ['#fdf2f8', '#fbcfe8', '#831843'],
  preto: ['#f5f5f4', '#d6d3d1', '#1c1917'],
}

function paletaDaCor(cor: string) {
  const chave = cor
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
  return PALETAS[Object.keys(PALETAS).find((k) => chave.includes(k)) ?? 'branco']
}

function diaDaSemana(data: string) {
  const [d, m, a] = data.split('/').map(Number)
  return DIAS[new Date(a, m - 1, d).getDay()]
}

function hojeBR() {
  return new Date().toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })
}

// Quando a mensagem gerada pela IA ainda não é de hoje, monta uma a partir do
// próprio texto do Evangelho: a primeira fala marcante entre aspas.
async function mensagemDireto(): Promise<Mensagem> {
  const r = await fetch('https://liturgia.up.railway.app/v2/?format=json')
  if (!r.ok) throw new Error('falha')
  const lit = await r.json()
  const [ev] = lit.leituras.evangelho
  const texto: string = ev.texto
    .replace(/(^|[\s(])\d{1,3}(?=[“"‘'A-Za-zÀ-ÿ])/g, '$1')
    .replace(/\s+/g, ' ')
  const falas = [...texto.matchAll(/“([^”]+)”/g)]
    .flatMap((m) => m[1].split(/(?<=[.!?])\s+/))
    .map((f) => f.replace(/[‘’]/g, '').trim())
    .filter((f) => f.split(' ').length >= 6 && f.split(' ').length <= 24)
  const versiculo = falas[falas.length - 1] ?? texto.split(/(?<=[.!?])\s+/)[1] ?? ''
  return {
    data: lit.data,
    liturgia: lit.liturgia,
    cor: lit.cor,
    referencia: ev.referencia,
    versiculo,
    mensagem:
      'Que a Palavra de Deus de hoje ilumine os seus passos, fortaleça a sua fé e faça do seu dia um tempo de graça e de paz.',
  }
}

function quebrarLinhas(ctx: CanvasRenderingContext2D, texto: string, larguraMax: number) {
  const linhas: string[] = []
  let atual = ''
  for (const palavra of texto.split(' ')) {
    const teste = atual ? `${atual} ${palavra}` : palavra
    if (ctx.measureText(teste).width > larguraMax && atual) {
      linhas.push(atual)
      atual = palavra
    } else {
      atual = teste
    }
  }
  if (atual) linhas.push(atual)
  return linhas
}

function desenharCard(canvas: HTMLCanvasElement, m: Mensagem) {
  const ctx = canvas.getContext('2d')!
  const [topo, base, destaque] = paletaDaCor(m.cor)
  const serif = 'Georgia, "Times New Roman", serif'
  const cx = LARGURA / 2

  // Fundo
  const fundo = ctx.createLinearGradient(0, 0, 0, ALTURA)
  fundo.addColorStop(0, topo)
  fundo.addColorStop(1, base)
  ctx.fillStyle = fundo
  ctx.fillRect(0, 0, LARGURA, ALTURA)

  // Raios de luz saindo da parte de baixo
  ctx.save()
  ctx.globalAlpha = 0.18
  ctx.fillStyle = '#ffffff'
  for (let i = 0; i < 14; i++) {
    const ang = Math.PI + (i / 13) * Math.PI
    ctx.beginPath()
    ctx.moveTo(cx, ALTURA + 40)
    ctx.lineTo(cx + Math.cos(ang - 0.04) * 1600, ALTURA + 40 + Math.sin(ang - 0.04) * 1600)
    ctx.lineTo(cx + Math.cos(ang + 0.04) * 1600, ALTURA + 40 + Math.sin(ang + 0.04) * 1600)
    ctx.closePath()
    ctx.fill()
  }
  ctx.restore()

  // Brilho central
  const brilho = ctx.createRadialGradient(cx, 560, 50, cx, 560, 620)
  brilho.addColorStop(0, 'rgba(255,255,255,0.75)')
  brilho.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = brilho
  ctx.fillRect(0, 0, LARGURA, ALTURA)

  // Moldura fina
  ctx.strokeStyle = destaque
  ctx.globalAlpha = 0.35
  ctx.lineWidth = 3
  ctx.strokeRect(40, 40, LARGURA - 80, ALTURA - 80)
  ctx.globalAlpha = 1

  ctx.textAlign = 'center'
  ctx.fillStyle = '#1c1917'

  // Data e dia da semana
  ctx.font = `bold 108px ${serif}`
  ctx.fillText(m.data, cx, 210)
  ctx.font = `italic 50px ${serif}`
  ctx.fillText(diaDaSemana(m.data), cx, 278)

  // Rótulo do Evangelho
  ctx.fillStyle = destaque
  ctx.font = `bold 30px ${serif}`
  ctx.fillText(`EVANGELHO · ${m.referencia}`.toUpperCase(), cx, 360)
  ctx.fillRect(cx - 70, 382, 140, 3)

  let y = 470

  // Versículo
  if (m.versiculo) {
    ctx.font = `italic 46px ${serif}`
    const linhas = quebrarLinhas(ctx, `“${m.versiculo}”`, 860)
    for (const linha of linhas) {
      ctx.fillText(linha, cx, y)
      y += 62
    }
    y += 40
  }

  // Mensagem
  ctx.fillStyle = '#292524'
  ctx.font = `40px ${serif}`
  for (const linha of quebrarLinhas(ctx, m.mensagem, 840)) {
    ctx.fillText(linha, cx, y)
    y += 56
  }

  // Cruz
  const cruzY = Math.max(y + 30, 1000)
  ctx.fillStyle = destaque
  ctx.globalAlpha = 0.85
  ctx.fillRect(cx - 6, cruzY, 12, 70)
  ctx.fillRect(cx - 26, cruzY + 18, 52, 12)
  ctx.globalAlpha = 1

  // BOM DIA!!
  ctx.fillStyle = '#1c1917'
  ctx.font = `bold 96px ${serif}`
  ctx.fillText('BOM DIA!!', cx, 1200)

  // Rodapé
  ctx.fillStyle = destaque
  ctx.font = `26px ${serif}`
  ctx.fillText(`${m.liturgia} · Biblioteca do Altar`, cx, 1268)
}

export function MensagemDoDiaPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [msg, setMsg] = useState<Mensagem | null>(null)
  const [erro, setErro] = useState(false)
  const [aviso, setAviso] = useState('')

  useEffect(() => {
    if (mensagemSalva.data === hojeBR()) {
      setMsg(mensagemSalva)
    } else {
      mensagemDireto()
        .then(setMsg)
        .catch(() => (mensagemSalva.mensagem ? setMsg(mensagemSalva) : setErro(true)))
    }
  }, [])

  useEffect(() => {
    if (msg && canvasRef.current) desenharCard(canvasRef.current, msg)
  }, [msg])

  function gerarArquivo(): Promise<File> {
    return new Promise((resolve, reject) => {
      canvasRef.current!.toBlob((blob) => {
        if (!blob) return reject(new Error('falha'))
        const nome = `bom-dia-${msg!.data.replaceAll('/', '-')}.png`
        resolve(new File([blob], nome, { type: 'image/png' }))
      }, 'image/png')
    })
  }

  async function baixar() {
    const arquivo = await gerarArquivo()
    const url = URL.createObjectURL(arquivo)
    const a = document.createElement('a')
    a.href = url
    a.download = arquivo.name
    a.click()
    URL.revokeObjectURL(url)
  }

  async function compartilhar() {
    const arquivo = await gerarArquivo()
    if (navigator.canShare?.({ files: [arquivo] })) {
      try {
        await navigator.share({ files: [arquivo] })
      } catch {
        /* usuário cancelou */
      }
    } else {
      await baixar()
      setAviso('Imagem baixada. Anexe-a no WhatsApp pelo clipe 📎.')
    }
  }

  async function copiarTexto() {
    if (!msg) return
    const texto = `${msg.data} – ${diaDaSemana(msg.data)}\n\n“${msg.versiculo}” (${msg.referencia})\n\n${msg.mensagem}\n\nBOM DIA!! 🙏`
    await navigator.clipboard.writeText(texto)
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
    </div>
  )
}
