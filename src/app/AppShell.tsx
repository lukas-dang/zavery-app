import { Outlet, ScrollRestoration } from 'react-router'
import { useLibrary } from '../library/libraryContext'
import { ConnectScreen } from '../settings/ConnectScreen'
import { BottomNav } from './BottomNav'

export function AppShell() {
  const { hasToken } = useLibrary()
  if (!hasToken) return <ConnectScreen />

  return (
    <div className="min-h-dvh pb-[calc(4rem+env(safe-area-inset-bottom))]">
      <Outlet />
      <BottomNav />
      <ScrollRestoration />
    </div>
  )
}
