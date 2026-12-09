export interface Santuario {
  nome: string
  descricao: string
  url: string
  icone: string
}

export const santuarioEmDestaque: Santuario = {
  nome: 'Santuário São José',
  descricao: 'Paróquia São José — Osvaldo Cruz (SP), Diocese de Marília.',
  url: 'https://diocesedemarilia.com.br/paroquias/regiao-ii/paroquia-sao-jose-osvaldo-cruz/',
  icone: '⛪',
}

export const santuariosBrasil: Santuario[] = [
  {
    nome: 'Santuário Nacional de Aparecida',
    descricao: 'Padroeira do Brasil — Aparecida (SP).',
    url: 'https://www.a12.com',
    icone: '🙏',
  },
]

export const santuariosMundo: Santuario[] = [
  {
    nome: 'Vaticano — Basílica de São Pedro',
    descricao: 'Santa Sé, Roma (Itália).',
    url: 'https://www.vatican.va',
    icone: '🕊️',
  },
  {
    nome: 'Santuário de Fátima',
    descricao: 'Fátima (Portugal).',
    url: 'https://www.fatima.pt',
    icone: '✨',
  },
  {
    nome: 'Santuário de Lourdes',
    descricao: 'Lourdes (França).',
    url: 'https://www.lourdes-france.org',
    icone: '💧',
  },
  {
    nome: 'Basílica de Nossa Senhora de Guadalupe',
    descricao: 'Cidade do México (México).',
    url: 'https://www.virgendeguadalupe.org.mx',
    icone: '🌹',
  },
]
