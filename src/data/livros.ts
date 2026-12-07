export interface Livro {
  slug: string
  titulo: string
  subtitulo: string
  categoria: string
  descricaoCurta: string
  icone: string
  disponivel: boolean
  externalUrl?: string
  capaUrl?: string
}

export const livrosPadrao: Livro[] = [
  {
    slug: 'servir-no-altar',
    titulo: 'Servir no Altar',
    subtitulo: 'E-book para Acólitos e Coroinhas',
    categoria: 'Formação e Gestão',
    descricaoCurta:
      'E-book com tudo o que Acólitos e Coroinhas precisam saber para servir bem no altar.',
    icone: '📗',
    disponivel: true,
    externalUrl: '/livros/servir-no-altar.pdf',
  },
]
