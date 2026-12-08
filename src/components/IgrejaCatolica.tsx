import { NewsSection } from './NewsSection'
import { LinkListSection } from './LinkListSection'
import { DestaquesIA } from './DestaquesIA'
import { LeituraDoDia } from './LeituraDoDia'
import { fontesOficiais } from '../data/fontesOficiais'
import { radiosTv } from '../data/radiosTv'
import { cursosFormacao } from '../data/cursosFormacao'
import { diocesesProximas } from '../data/diocesesProximas'

export function IgrejaCatolica() {
  return (
    <section className="px-4 sm:px-6 py-8">
      <h2 className="text-xl font-bold text-altar-text mb-1">A Igreja Católica</h2>
      <p className="text-sm text-altar-muted mb-6">
        Liturgia diária, notícias do Vaticano e da Igreja no Brasil, rádios, TVs e formação.
      </p>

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

      <div className="mt-10 pt-6 border-t border-altar-border">
        <p className="text-xs text-altar-muted mb-3">
          Não existe uma fonte nacional que agregue notícias específicas de coroinhas e
          acólitos de cada paróquia — esse conteúdo costuma ficar só nas redes sociais de
          cada grupo. Se você tiver contas, grupos ou paróquias específicas que queira que a
          gente acompanhe aqui, é só pedir para adicionar.
        </p>
        <div className="flex flex-wrap gap-3">
          {fontesOficiais.map((fonte) => (
            <a
              key={fonte.nome}
              href={fonte.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-altar-gold-light hover:underline"
            >
              {fonte.icone} {fonte.nome}
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
