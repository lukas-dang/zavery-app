import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { fetchHeadCommit, GitHubTokenError } from './github'
import { LibraryContext, type LibraryState, type SyncProblem } from './libraryContext'
import { libraryFromFiles } from './parseLibrary'
import { clearSnapshot, loadSnapshot, saveSnapshot } from './snapshotCache'
import { syncSnapshot } from './sync'
import { loadToken, removeToken, saveToken } from './token'
import type { Snapshot } from './types'

const RESYNC_AFTER_MS = 60_000

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState(loadToken)
  const [snapshot, setSnapshot] = useState<Snapshot>()
  const [syncing, setSyncing] = useState(false)
  const [problem, setProblem] = useState<SyncProblem>()
  const snapshotRef = useRef<Snapshot | undefined>(undefined)
  const syncingRef = useRef(false)
  const lastSyncStartRef = useRef(0)

  const sync = useCallback(async (syncToken: string) => {
    if (syncingRef.current) return
    syncingRef.current = true
    lastSyncStartRef.current = Date.now()
    setSyncing(true)
    try {
      const next = await syncSnapshot(syncToken, snapshotRef.current)
      snapshotRef.current = next
      setSnapshot(next)
      setProblem(undefined)
      await saveSnapshot(next)
    } catch (error) {
      setProblem(error instanceof GitHubTokenError ? 'token' : 'offline')
    } finally {
      syncingRef.current = false
      setSyncing(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    void loadSnapshot().then((cached) => {
      if (cancelled) return
      snapshotRef.current = cached
      setSnapshot(cached)
      const storedToken = loadToken()
      if (storedToken) void sync(storedToken)
    })
    return () => {
      cancelled = true
    }
  }, [sync])

  useEffect(() => {
    if (!token) return
    const syncToken = token
    function syncWhenBack() {
      if (document.visibilityState !== 'visible') return
      if (Date.now() - lastSyncStartRef.current < RESYNC_AFTER_MS) return
      void sync(syncToken)
    }
    function syncWhenOnline() {
      void sync(syncToken)
    }
    document.addEventListener('visibilitychange', syncWhenBack)
    window.addEventListener('online', syncWhenOnline)
    return () => {
      document.removeEventListener('visibilitychange', syncWhenBack)
      window.removeEventListener('online', syncWhenOnline)
    }
  }, [token, sync])

  const connect = useCallback(
    async (newToken: string) => {
      await fetchHeadCommit(newToken)
      saveToken(newToken)
      setToken(newToken)
      void navigator.storage?.persist?.()
      await sync(newToken)
    },
    [sync],
  )

  const disconnect = useCallback(async () => {
    removeToken()
    setToken(undefined)
    snapshotRef.current = undefined
    setSnapshot(undefined)
    setProblem(undefined)
    await clearSnapshot()
  }, [])

  const refresh = useCallback(() => {
    if (token) void sync(token)
  }, [token, sync])

  const library = useMemo(
    () => snapshot && libraryFromFiles(Object.fromEntries(Object.entries(snapshot.files).map(([path, file]) => [path, file.text]))),
    [snapshot],
  )

  const state = useMemo<LibraryState>(
    () => ({
      library,
      commit: snapshot?.commit,
      syncedAt: snapshot?.syncedAt,
      syncing,
      problem,
      hasToken: token !== undefined,
      connect,
      disconnect,
      refresh,
    }),
    [library, snapshot, syncing, problem, token, connect, disconnect, refresh],
  )

  return <LibraryContext value={state}>{children}</LibraryContext>
}
