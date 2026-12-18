import { House, List } from 'lucide-react'
import { NavLink } from 'react-router'

const TABS = [
  { to: '/', label: 'Domů', Icon: House, end: true },
  { to: '/vse', label: 'Vše', Icon: List, end: false },
]

export function BottomNav() {
  return (
    <nav
      aria-label="Hlavní navigace"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-zinc-200/80 bg-zinc-50/90 pb-[env(safe-area-inset-bottom)] backdrop-blur dark:border-zinc-800/80 dark:bg-zinc-950/90"
    >
      <div className="mx-auto grid max-w-2xl grid-cols-2">
        {TABS.map(({ to, label, Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex h-16 flex-col items-center justify-center gap-0.5 text-xs font-medium ${
                isActive ? 'text-teal-700 dark:text-teal-400' : 'text-zinc-500 dark:text-zinc-400'
              }`
            }
          >
            <Icon className="size-6" aria-hidden />
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
