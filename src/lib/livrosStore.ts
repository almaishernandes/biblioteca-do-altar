import type { Livro } from '../data/livros'
import { livrosPadrao } from '../data/livros'
import { supabase } from './supabase'

interface LivroRow {
  slug: string
  titulo: string
  subtitulo: string
  categoria: string
  descricao_curta: string
  icone: string
  disponivel: boolean
  external_url: string | null
  capa_url: string | null
  ordem: number
}

function paraLivro(row: LivroRow): Livro {
  return {
    slug: row.slug,
    titulo: row.titulo,
    subtitulo: row.subtitulo,
    categoria: row.categoria,
    descricaoCurta: row.descricao_curta,
    icone: row.icone,
    disponivel: row.disponivel,
    externalUrl: row.external_url ?? undefined,
    capaUrl: row.capa_url ?? undefined,
  }
}

function paraRow(livro: Livro, ordem: number): Omit<LivroRow, 'ordem'> & { ordem: number } {
  return {
    slug: livro.slug,
    titulo: livro.titulo,
    subtitulo: livro.subtitulo,
    categoria: livro.categoria,
    descricao_curta: livro.descricaoCurta,
    icone: livro.icone,
    disponivel: livro.disponivel,
    external_url: livro.externalUrl ?? null,
    capa_url: livro.capaUrl ?? null,
    ordem,
  }
}

export async function getLivros(): Promise<Livro[]> {
  if (!supabase) return livrosPadrao

  const { data, error } = await supabase
    .from('biblioteca_livros')
    .select('*')
    .order('ordem', { ascending: true })

  if (error || !data) return livrosPadrao
  return data.map(paraLivro)
}

export async function salvarLivro(livro: Livro, ordem: number): Promise<void> {
  if (!supabase) throw new Error('Supabase não configurado')
  const { error } = await supabase.from('biblioteca_livros').upsert(paraRow(livro, ordem))
  if (error) throw error
}

export async function removerLivro(slug: string): Promise<void> {
  if (!supabase) throw new Error('Supabase não configurado')
  const { error } = await supabase.from('biblioteca_livros').delete().eq('slug', slug)
  if (error) throw error
}

export async function salvarOrdem(livros: Livro[]): Promise<void> {
  if (!supabase) throw new Error('Supabase não configurado')
  const cliente = supabase
  const atualizacoes = livros.map((livro, index) =>
    cliente.from('biblioteca_livros').update({ ordem: index }).eq('slug', livro.slug)
  )
  const resultados = await Promise.all(atualizacoes)
  const falha = resultados.find((r) => r.error)
  if (falha?.error) throw falha.error
}

export async function enviarArquivo(file: File, slug: string): Promise<string> {
  if (!supabase) throw new Error('Supabase não configurado')
  const caminho = `${slug}-${Date.now()}.pdf`
  const { error } = await supabase.storage
    .from('biblioteca-arquivos')
    .upload(caminho, file, { contentType: 'application/pdf', upsert: true })
  if (error) throw error

  const { data } = supabase.storage.from('biblioteca-arquivos').getPublicUrl(caminho)
  return data.publicUrl
}

export async function enviarCapa(file: File, slug: string): Promise<string> {
  if (!supabase) throw new Error('Supabase não configurado')
  const extensao = file.name.split('.').pop() || 'jpg'
  const caminho = `capas/${slug}-${Date.now()}.${extensao}`
  const { error } = await supabase.storage
    .from('biblioteca-arquivos')
    .upload(caminho, file, { contentType: file.type, upsert: true })
  if (error) throw error

  const { data } = supabase.storage.from('biblioteca-arquivos').getPublicUrl(caminho)
  return data.publicUrl
}
