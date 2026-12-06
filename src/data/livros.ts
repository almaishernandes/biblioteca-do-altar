export interface Livro {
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
  {
    slug: 'guia-zelusdomus',
    titulo: 'Guia de Uso do ZelusDomus',
    subtitulo: 'O passo a passo do aplicativo, função por função',
    categoria: 'Formação e Gestão',
    descricaoCurta:
      'Como entrar no ZelusDomus e o que cada função enxerga — de Coroinha a Coordenador — com a fórmula da senha e um roteiro completo de cada tela.',
    icone: '📖',
    disponivel: true,
  },
  {
    slug: 'biblia-sagrada',
    titulo: 'Bíblia Sagrada',
    subtitulo: 'Sagrada Escritura — texto oficial em português',
    categoria: 'Textos Sagrados',
    descricaoCurta:
      'A Bíblia Sagrada na íntegra, em português, publicada oficialmente pelo site do Vaticano.',
    icone: '📕',
    disponivel: false,
  },
  {
    slug: 'catecismo-igreja-catolica',
    titulo: 'Catecismo da Igreja Católica',
    subtitulo: 'Texto oficial completo, em português',
    categoria: 'Textos Sagrados',
    descricaoCurta:
      'O Catecismo da Igreja Católica na íntegra, publicado oficialmente pelo site do Vaticano — doutrina, moral e oração.',
    icone: '📘',
    disponivel: false,
  },
  {
    slug: 'mes-de-maria',
    titulo: 'Mês de Maria',
    subtitulo: 'Devocionário mariano clássico (FTD)',
    categoria: 'Devocionários',
    descricaoCurta:
      'Devocionário mariano de domínio público, disponível gratuitamente para download no Internet Archive.',
    icone: '🌹',
    disponivel: false,
  },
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
