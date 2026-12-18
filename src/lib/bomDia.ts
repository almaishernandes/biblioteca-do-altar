export interface Mensagem {
  data: string
  liturgia: string
  cor: string
  referencia: string
  trecho: string
}

export const LARGURA = 1080
export const ALTURA = 1350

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

export function diaDaSemana(data: string) {
  const [d, m, a] = data.split('/').map(Number)
  return DIAS[new Date(a, m - 1, d).getDay()]
}


const contarPalavras = (t: string) => t.split(/\s+/).filter(Boolean).length
const MAX_PALAVRAS = 70

// Corta um texto em frases inteiras, sem passar de MAX_PALAVRAS.
function limitarFrases(texto: string) {
  const frases = texto.split(/(?<=[.!?;:])\s+/)
  let saida = ''
  for (const f of frases) {
    const teste = saida ? `${saida} ${f}` : f
    if (saida && contarPalavras(teste) > MAX_PALAVRAS) break
    saida = teste
  }
  return /[.!?]$/.test(saida) ? saida : `${saida}.`
}

// Escolhe o trecho do Evangelho do dia que vai no card: a fala mais longa entre
// aspas (normalmente a de Jesus ou do anjo); se não houver fala com tamanho bom,
// usa o começo da narrativa.
export function extrairTrecho(textoBruto: string) {
  const texto = textoBruto
    .replace(/(^|[\s(])\d{1,3}(?=[“"″‘'A-Za-zÀ-ÿ])/g, '$1')
    .replace(/[″"]/g, '“')
    .replace(/\s+/g, ' ')
    .trim()
  const falas = [...texto.matchAll(/“([^”“]+)”/g)].map((m) => m[1].trim())
  const maior = falas.sort((x, y) => contarPalavras(y) - contarPalavras(x))[0]
  if (maior && contarPalavras(maior) >= 15) return limitarFrases(maior)
  return limitarFrases(texto.replace(/^Naquele tempo,\s*/i, '').replace(/[“”‘’]/g, ''))
}

// Busca o Evangelho de hoje e monta a mensagem só com um trecho dele.
export async function carregarMensagem(): Promise<Mensagem> {
  const r = await fetch('https://liturgia.up.railway.app/v2/?format=json')
  if (!r.ok) throw new Error('falha')
  const lit = await r.json()
  const [ev] = lit.leituras.evangelho
  return {
    data: lit.data,
    liturgia: lit.liturgia,
    cor: lit.cor,
    referencia: ev.referencia,
    trecho: extrairTrecho(ev.texto),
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

export function desenharCard(canvas: HTMLCanvasElement, m: Mensagem) {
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

  // Trecho do Evangelho: a fonte diminui até caber entre o título e a cruz
  const topo0 = 430
  const limite = 1020
  let tam = 52
  let linhas: string[] = []
  for (; tam >= 30; tam -= 2) {
    ctx.font = `italic ${tam}px ${serif}`
    linhas = quebrarLinhas(ctx, `“${m.trecho}”`, 880)
    if (linhas.length * tam * 1.4 <= limite - topo0) break
  }
  const alturaLinha = tam * 1.4
  let y = topo0 + (limite - topo0 - linhas.length * alturaLinha) / 2 + tam
  ctx.fillStyle = '#1c1917'
  for (const linha of linhas) {
    ctx.fillText(linha, cx, y)
    y += alturaLinha
  }

  // Cruz
  const cruzY = 1040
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

export function textoDaMensagem(m: Mensagem) {
  return `${m.data} – ${diaDaSemana(m.data)}\n\n“${m.trecho}”\n(${m.referencia})\n\nBOM DIA!! 🙏`
}

export function gerarArquivo(canvas: HTMLCanvasElement, m: Mensagem): Promise<File> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) return reject(new Error('falha'))
      resolve(new File([blob], `bom-dia-${m.data.replaceAll('/', '-')}.png`, { type: 'image/png' }))
    }, 'image/png')
  })
}

export function baixarArquivo(arquivo: File) {
  const url = URL.createObjectURL(arquivo)
  const a = document.createElement('a')
  a.href = url
  a.download = arquivo.name
  a.click()
  URL.revokeObjectURL(url)
}

// Abre a folha de compartilhar do celular com a imagem + texto (aí é só escolher
// WhatsApp → a Lista de transmissão). Retorna false quando o aparelho não permite
// compartilhar imagens (computador): nesse caso a imagem é baixada.
export async function compartilharCard(canvas: HTMLCanvasElement, m: Mensagem): Promise<boolean> {
  const arquivo = await gerarArquivo(canvas, m)
  if (navigator.canShare?.({ files: [arquivo] })) {
    try {
      await navigator.share({ files: [arquivo], text: textoDaMensagem(m) })
    } catch {
      /* usuário cancelou */
    }
    return true
  }
  baixarArquivo(arquivo)
  return false
}

// Link do WhatsApp com o texto pronto (o usuário escolhe a lista de transmissão)
export function linkWhatsAppTexto(m: Mensagem) {
  return `https://wa.me/?text=${encodeURIComponent(textoDaMensagem(m))}`
}
