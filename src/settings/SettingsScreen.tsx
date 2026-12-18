import { useState } from 'react'
import { DATA_REPO } from '../config'
import { useLibrary } from '../library/libraryContext'
import { countNotes, formatSince } from '../ui/format'
import { ScreenHeader } from '../ui/ScreenHeader'
import { useNow } from '../ui/useNow'
import { TokenForm } from './TokenForm'
import { TokenSteps } from './TokenSteps'

const SECTION = 'rounded-2xl bg-white p-4 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-800'

export function SettingsScreen() {
  const { library, commit, syncedAt, syncing, problem, refresh, disconnect } = useLibrary()
  const [replacingToken, setReplacingToken] = useState(false)
  const now = useNow()
  const showTokenForm = replacingToken || problem === 'token'

  function confirmDisconnect() {
    if (window.confirm('Odstranit token a stažené poznámky z tohoto zařízení? Homepage zůstane.')) void disconnect()
  }

  return (
    <>
      <ScreenHeader title="Nastavení" back />
      <main className="mx-auto max-w-2xl space-y-4 px-4 py-4">
        <section className={SECTION}>
          <h2 className="font-semibold">Poznámky</h2>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
            <dt className="text-zinc-500">Repo</dt>
            <dd>
              {DATA_REPO.owner}/{DATA_REPO.name}
            </dd>
            <dt className="text-zinc-500">Staženo</dt>
            <dd>{library ? countNotes(library.notes.length) : 'zatím nic'}</dd>
            <dt className="text-zinc-500">Aktualizováno</dt>
            <dd>{syncedAt ? formatSince(syncedAt, now) : 'zatím ne'}</dd>
            <dt className="text-zinc-500">Verze dat</dt>
            <dd className="font-mono">{commit?.slice(0, 7) ?? 'žádná'}</dd>
          </dl>
          {library && library.skippedFiles.length > 0 && (
            <p className="mt-3 text-sm text-amber-800 dark:text-amber-300">
              Nepodařilo se načíst: {library.skippedFiles.join(', ')}. Spusť v repu kontrolu formátu.
            </p>
          )}
          <button
            type="button"
            onClick={refresh}
            disabled={syncing}
            className="mt-4 h-11 w-full rounded-xl bg-zinc-100 font-medium active:bg-zinc-200 disabled:opacity-50 dark:bg-zinc-800 dark:active:bg-zinc-700"
          >
            {syncing ? 'Aktualizuji' : 'Aktualizovat teď'}
          </button>
        </section>

        <section className={SECTION}>
          <h2 className="font-semibold">Token GitHubu</h2>
          {problem === 'token' && (
            <p className="mt-2 text-sm text-amber-800 dark:text-amber-300">
              GitHub uložený token odmítá, nejspíš vypršel. Vytvoř nový a vlož ho sem.
            </p>
          )}
          {showTokenForm ? (
            <div className="mt-4 space-y-4">
              <TokenSteps />
              <TokenForm onConnected={() => setReplacingToken(false)} />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setReplacingToken(true)}
              className="mt-3 h-11 w-full rounded-xl bg-zinc-100 font-medium active:bg-zinc-200 dark:bg-zinc-800 dark:active:bg-zinc-700"
            >
              Vložit nový token
            </button>
          )}
          <button
            type="button"
            onClick={confirmDisconnect}
            className="mt-2 h-11 w-full rounded-xl font-medium text-red-700 active:bg-red-50 dark:text-red-400 dark:active:bg-red-950"
          >
            Odstranit z tohoto zařízení
          </button>
        </section>

        <p className="px-1 text-xs text-zinc-500">Verze aplikace {__BUILD_ID__}</p>
      </main>
    </>
  )
}
