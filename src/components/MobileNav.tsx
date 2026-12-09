import { Home, Newspaper, Radio } from 'lucide-react'

const navItems = [
  { href: '#inicio', label: 'Início', icon: Home, external: false },
  { href: '#atualidades', label: 'Atualidades', icon: Newspaper, external: false },
  {
    href: 'https://altares.servidoresnoaltar.com.br/radio',
    label: 'Rádio e TV',
    icon: Radio,
    external: true,
  },
]

export function MobileNav() {
  return (
    <nav
      className="flex shrink-0 border-t-2 border-altar-gold shadow-[0_-4px_16px_rgba(0,0,0,0.4)]"
      style={{ background: 'linear-gradient(0deg, #1e5a3a 0%, #b8860b 100%)' }}
    >
      {navItems.map(({ href, label, icon: Icon, external }) => (
        <a
          key={label}
          href={href}
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          className="flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] text-altar-muted hover:text-altar-gold-light transition-colors"
        >
          <Icon className="h-5 w-5" strokeWidth={1.5} />
          {label}
        </a>
      ))}
    </nav>
  )
}
