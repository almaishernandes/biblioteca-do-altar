import { NewsSection } from './NewsSection'
import { LinkListSection } from './LinkListSection'
import { DestaquesIA } from './DestaquesIA'
import { LeituraDoDia } from './LeituraDoDia'
import { radiosTv } from '../data/radiosTv'
import { cursosFormacao } from '../data/cursosFormacao'
import { diocesesProximas } from '../data/diocesesProximas'

export function IgrejaCatolica() {
  return (
    <section className="px-4 sm:px-6 py-8">
      <LeituraDoDia />

      <DestaquesIA />

      <NewsSection
        titulo="Liturgia, eventos e a palavra de bispos e do Papa"
        fonte="Vatican News"
        rssUrl="https://www.vaticannews.va/pt.rss.xml"
      />

      <NewsSection
        titulo="Notícias, eventos e a Igreja no Brasil"
        fonte="CNBB"
        rssUrl="https://www.cnbb.org.br/feed/"
      />

      <NewsSection
        titulo="Música, shows e cultura católica"
        fonte="Canção Nova"
        rssUrl="https://noticias.cancaonova.com/feed/"
      />

      <NewsSection
        titulo="Vida dos santos da Igreja Católica"
        fonte="Canção Nova — Santo do Dia"
        rssUrl="https://santo.cancaonova.com/feed/"
      />

      <NewsSection
        titulo="Cursos, palestras, podcasts e testemunhos de leigos"
        fonte="Aleteia"
        rssUrl="https://pt.aleteia.org/feed/"
      />

      <LinkListSection titulo="Rádios e TVs católicas" links={radiosTv} />

      <LinkListSection titulo="Cursos e formação de leigos" links={cursosFormacao} />

      <LinkListSection titulo="Diocese de Marília e dioceses próximas" links={diocesesProximas} />
    </section>
  )
}
