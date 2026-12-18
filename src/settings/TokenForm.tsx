import { type FormEvent, useState } from 'react'
import { DATA_REPO } from '../config'
import { GitHubTokenError } from '../library/github'
import { useLibrary } from '../library/libraryContext'

type FormState = 'idle' | 'checking' | 'rejected' | 'unavailable'

export function TokenForm({ onConnected }: { onConnected?: () => void }) {
  const { connect } = useLibrary()
  const [token, setToken] = useState('')
  const [state, setState] = useState<FormState>('idle')

  async function submit(event: FormEvent) {
    event.preventDefault()
    setState('checking')
    try {
      await connect(token.trim())
      setState('idle')
      onConnected?.()
    } catch (error) {
      setState(error instanceof GitHubTokenError ? 'rejected' : 'unavailable')
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="space-y-3">
      <label className="block">
        <span className="text-sm font-medium">Token</span>
        <input
          type="password"
          autoComplete="off"
          spellCheck={false}
          value={token}
          onChange={(event) => setToken(event.target.value)}
          placeholder="github_pat_…"
          className="mt-1 block h-12 w-full rounded-xl bg-white px-3 font-mono text-base ring-1 ring-zinc-200 outline-none focus:ring-2 focus:ring-teal-600 dark:bg-zinc-900 dark:ring-zinc-800"
        />
      </label>
      {state === 'rejected' && (
        <p role="alert" className="text-sm text-amber-800 dark:text-amber-300">
          GitHub token nepřijal. Zkontroluj, že má přístup k repu {DATA_REPO.name} a právo Contents: Read-only.
        </p>
      )}
      {state === 'unavailable' && (
        <p role="alert" className="text-sm text-amber-800 dark:text-amber-300">
          GitHub teď není dostupný. Zkus to za chvíli znovu.
        </p>
      )}
      <button
        type="submit"
        disabled={state === 'checking' || token.trim() === ''}
        className="h-12 w-full rounded-xl bg-teal-700 font-semibold text-white active:bg-teal-800 disabled:opacity-50 dark:bg-teal-500 dark:text-zinc-950"
      >
        {state === 'checking' ? 'Ověřuji token' : 'Připojit'}
      </button>
    </form>
  )
}
