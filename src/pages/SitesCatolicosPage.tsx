import { LinkListSection } from '../components/LinkListSection'
import { diocesesProximas } from '../data/diocesesProximas'

export function SitesCatolicosPage() {
  return (
    <section className="px-4 sm:px-6 py-8">
      <h2 className="text-xl font-bold text-altar-text mb-6">Sites Católicos</h2>

      <LinkListSection titulo="Diocese de Marília e dioceses próximas" links={diocesesProximas} />
    </section>
  )
}
