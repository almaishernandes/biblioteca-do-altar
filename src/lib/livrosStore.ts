import { livrosPadrao, type Livro } from '../data/livros'

const STORAGE_KEY = 'biblioteca-altar:livros-overrides'

export function getLivros(): Livro[] {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return livrosPadrao
  try {
    const parsed = JSON.parse(raw) as Livro[]
    if (!Array.isArray(parsed)) return livrosPadrao
    return parsed
  } catch {
    return livrosPadrao
  }
}

export function saveLivros(livros: Livro[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(livros))
}

export function hasOverrides(): boolean {
  return localStorage.getItem(STORAGE_KEY) !== null
}

export function resetLivros(): void {
  localStorage.removeItem(STORAGE_KEY)
}

export function gerarCodigoFonte(livros: Livro[]): string {
  const itens = livros
    .map((livro) => {
      const campos = [
        `    slug: ${JSON.stringify(livro.slug)}`,
        `    titulo: ${JSON.stringify(livro.titulo)}`,
        `    subtitulo: ${JSON.stringify(livro.subtitulo)}`,
        `    categoria: ${JSON.stringify(livro.categoria)}`,
        `    descricaoCurta: ${JSON.stringify(livro.descricaoCurta)}`,
        `    icone: ${JSON.stringify(livro.icone)}`,
        `    disponivel: ${livro.disponivel}`,
      ]
      if (livro.externalUrl) {
        campos.push(`    externalUrl: ${JSON.stringify(livro.externalUrl)}`)
      }
      return `  {\n${campos.join(',\n')},\n  }`
    })
    .join(',\n')

  return `export interface Livro {
  slug: string
  titulo: string
  subtitulo: string
  categoria: string
  descricaoCurta: string
  icone: string
  disponivel: boolean
  externalUrl?: string
}

export const livrosPadrao: Livro[] = [
${itens},
]
`
}
