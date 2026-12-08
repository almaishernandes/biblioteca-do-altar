import { Link } from 'react-router-dom'
import { NewsSection } from '../components/NewsSection'
import { LinkListSection } from '../components/LinkListSection'
import { DestaquesIA } from '../components/DestaquesIA'
import { LeituraDoDia } from '../components/LeituraDoDia'
import { fontesOficiais } from '../data/fontesOficiais'
import { radiosTv } from '../data/radiosTv'
import { cursosFormacao } from '../data/cursosFormacao'
import { diocesesProximas } from '../data/diocesesProximas'

export function EventosIgrejaCatolica() {
  return (
    <div>
      <section
        className="text-altar-text text-center px-4 sm:px-6 py-10 sm:py-14 border-b-2 border-altar-gold"
        style={{ background: 'linear-gradient(135deg, #1e5a3a 0%, #b8860b 100%)' }}
      >
        <Link to="/" className="text-sm text-altar-text/80 hover:text-altar-text">
          ← Biblioteca do Altar
        </Link>
        <h1 className="text-2xl sm:text-4xl font-bold mt-4 mb-3">A Igreja Católica</h1>
        <p className="max-w-2xl mx-auto text-altar-text/90">
          Acompanhe as principais decisões do Vaticano, as celebrações das paróquias locais e as
          ações sociais da Igreja Católica. Um espaço dedicado à fé, à oração e ao fortalecimento
          da comunidade cristã no dia a dia. Confira as reflexões do Evangelho e os eventos que
          marcam a caminhada da nossa Igreja.
        </p>
      </section>

      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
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
    </div>
  )
}
