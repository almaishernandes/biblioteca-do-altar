import { BookOpen, Church } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const navItems = [
  { to: '/', label: 'Livros', icon: BookOpen },
  { to: '/igreja-catolica', label: 'Igreja', icon: Church },
]

export function MobileNav() {
  return (
    <nav
      className="flex shrink-0 border-t-2 border-altar-gold shadow-[0_-4px_16px_rgba(0,0,0,0.4)]"
      style={{ background: 'linear-gradient(0deg, #1e5a3a 0%, #b8860b 100%)' }}
    >
      {navItems.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            `flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] ${
              isActive ? 'text-altar-gold-light' : 'text-altar-muted'
            }`
          }
        >
          <Icon className="h-5 w-5" strokeWidth={1.5} />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
