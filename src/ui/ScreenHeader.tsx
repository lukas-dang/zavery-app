import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useLibrary } from '../library/libraryContext'
import { IconButton } from './IconButton'

type Props = {
  title?: string
  back?: boolean
  actions?: ReactNode
  children?: ReactNode
}

export function ScreenHeader({ title, back = false, actions, children }: Props) {
  const navigate = useNavigate()
  const location = useLocation()
  const { problem } = useLibrary()

  function goBack() {
    if (location.key === 'default') void navigate('/')
    else void navigate(-1)
  }

  return (
    <header className="sticky top-0 z-20 border-b border-zinc-200/80 bg-zinc-50/90 pt-[env(safe-area-inset-top)] backdrop-blur dark:border-zinc-800/80 dark:bg-zinc-950/90">
      <div className="mx-auto flex h-14 max-w-2xl items-center gap-1 px-2">
        {back && (
          <IconButton label="Zpět" onClick={goBack}>
            <ChevronLeft />
          </IconButton>
        )}
        <div className="min-w-0 flex-1">
          {title && <h1 className={`truncate text-lg font-semibold ${back ? '' : 'pl-2'}`}>{title}</h1>}
        </div>
        {actions}
      </div>
      {children}
      {problem === 'token' && (
        <Link
          to="/nastaveni"
          className="block bg-amber-100 px-4 py-2 text-center text-sm text-amber-900 dark:bg-amber-500/20 dark:text-amber-200"
        >
          GitHub odmítl token, poznámky se neaktualizují. <span className="font-medium underline">Otevřít nastavení</span>
        </Link>
      )}
      {problem === 'offline' && (
        <p className="bg-zinc-200/70 px-4 py-2 text-center text-sm text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
          Bez připojení, ukazuji uložené poznámky.
        </p>
      )}
    </header>
  )
}
