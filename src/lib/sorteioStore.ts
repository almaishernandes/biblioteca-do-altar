import { supabase } from './supabase'

export interface Sorteio {
  titulo: string
  descricao: string
  /** ISO 8601 (UTC) ou vazio */
  dataHora: string
  local: string
  fotoUrl: string
  youtubeUrl: string
  numeroSorteado: string
  ganhador: string
  mostrarNaInicial: boolean
}

interface SorteioRow {
  id: string
  titulo: string
  descricao: string
  data_hora: string | null
  local: string
  foto_url: string | null
  youtube_url: string | null
  numero_sorteado: string | null
  ganhador: string | null
  mostrar_na_inicial: boolean
}

export const sorteioPadrao: Sorteio = {
  titulo: 'Sorteio da imagem de São Carlo Acutis',
  descricao:
    'Sorteio feito na urna com os números da rifa impressa, transmitido ao vivo. A gravação fica nesta página para quem quiser assistir depois.',
  dataHora: '',
  local: '',
  fotoUrl: '',
  youtubeUrl: '',
  numeroSorteado: '',
  ganhador: '',
  mostrarNaInicial: true,
}

function paraSorteio(row: SorteioRow): Sorteio {
  return {
    titulo: row.titulo,
    descricao: row.descricao,
    dataHora: row.data_hora ?? '',
    local: row.local,
    fotoUrl: row.foto_url ?? '',
    youtubeUrl: row.youtube_url ?? '',
    numeroSorteado: row.numero_sorteado ?? '',
    ganhador: row.ganhador ?? '',
    mostrarNaInicial: row.mostrar_na_inicial,
  }
}

export async function getSorteio(): Promise<Sorteio> {
  if (!supabase) return sorteioPadrao
  const { data, error } = await supabase
    .from('biblioteca_sorteio')
    .select('*')
    .eq('id', 'atual')
    .maybeSingle()
  if (error || !data) return sorteioPadrao
  return paraSorteio(data as SorteioRow)
}

export async function salvarSorteio(s: Sorteio): Promise<void> {
  if (!supabase) throw new Error('Supabase não configurado')
  const vazio = (v: string) => v.trim() || null
  const { error } = await supabase.from('biblioteca_sorteio').upsert({
    id: 'atual',
    titulo: s.titulo.trim() || sorteioPadrao.titulo,
    descricao: s.descricao.trim(),
    data_hora: vazio(s.dataHora),
    local: s.local.trim(),
    foto_url: vazio(s.fotoUrl),
    youtube_url: vazio(s.youtubeUrl),
    numero_sorteado: vazio(s.numeroSorteado),
    ganhador: vazio(s.ganhador),
    mostrar_na_inicial: s.mostrarNaInicial,
    updated_at: new Date().toISOString(),
  })
  if (error) throw error
}

export async function enviarFotoSorteio(file: File): Promise<string> {
  if (!supabase) throw new Error('Supabase não configurado')
  const extensao = file.name.split('.').pop() || 'jpg'
  const caminho = `sorteio/foto-${Date.now()}.${extensao}`
  const { error } = await supabase.storage
    .from('biblioteca-arquivos')
    .upload(caminho, file, { contentType: file.type, upsert: true })
  if (error) throw error
  const { data } = supabase.storage.from('biblioteca-arquivos').getPublicUrl(caminho)
  return data.publicUrl
}

/** Extrai o ID do vídeo de links do YouTube: watch?v=, youtu.be/, /live/, /shorts/, /embed/ */
export function youtubeId(url: string): string | null {
  const u = url.trim()
  if (!u) return null
  if (/^[\w-]{11}$/.test(u)) return u
  const m =
    u.match(/[?&]v=([\w-]{11})/) ||
    u.match(/youtu\.be\/([\w-]{11})/) ||
    u.match(/youtube\.com\/(?:live|shorts|embed)\/([\w-]{11})/)
  return m ? m[1] : null
}

export type FaseSorteio = 'sem-data' | 'antes' | 'ao-vivo' | 'resultado'

/** Fase do sorteio agora: resultado publicado > ao vivo (a partir de 15 min antes) > antes. */
export function faseDoSorteio(s: Sorteio, agora = Date.now()): FaseSorteio {
  if (s.numeroSorteado.trim()) return 'resultado'
  if (!s.dataHora) return 'sem-data'
  const inicio = new Date(s.dataHora).getTime()
  if (agora >= inicio - 15 * 60 * 1000) return 'ao-vivo'
  return 'antes'
}

export function formatarDataHora(iso: string): string {
  if (!iso) return ''
  const d = new Date(iso)
  const dia = d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
  const hora = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  return `${dia}, às ${hora}`
}
