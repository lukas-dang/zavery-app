import type { ReactNode } from 'react'
import { Link } from 'react-router'

const ICON_BUTTON =
  'grid size-11 shrink-0 place-items-center rounded-full text-zinc-600 hover:bg-zinc-200/70 active:bg-zinc-200 disabled:opacity-40 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:active:bg-zinc-700 [&_svg]:size-5'

type IconButtonProps = {
  label: string
  onClick: () => void
  disabled?: boolean
  children: ReactNode
}

export function IconButton({ label, onClick, disabled, children }: IconButtonProps) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} disabled={disabled} className={ICON_BUTTON}>
      {children}
    </button>
  )
}

type IconLinkProps = {
  label: string
  to: string
  children: ReactNode
}

export function IconLink({ label, to, children }: IconLinkProps) {
  return (
    <Link to={to} aria-label={label} title={label} className={ICON_BUTTON}>
      {children}
    </Link>
  )
}
