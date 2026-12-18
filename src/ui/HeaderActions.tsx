import { RefreshCw, Settings } from 'lucide-react'
import { useLibrary } from '../library/libraryContext'
import { formatSince } from './format'
import { IconButton, IconLink } from './IconButton'
import { useNow } from './useNow'

export function SyncButton() {
  const { syncing, syncedAt, refresh } = useLibrary()
  const now = useNow()
  const label = syncing ? 'Aktualizuji' : `Aktualizovat${syncedAt ? `, naposledy ${formatSince(syncedAt, now)}` : ''}`

  return (
    <IconButton label={label} onClick={refresh} disabled={syncing}>
      <RefreshCw className={syncing ? 'animate-spin' : undefined} />
    </IconButton>
  )
}

export function SettingsLink() {
  return (
    <IconLink label="Nastavení" to="/nastaveni">
      <Settings />
    </IconLink>
  )
}
