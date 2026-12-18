import { createContext, useContext } from 'react'
import type { Library } from './types'

export type SyncProblem = 'token' | 'offline'

export type LibraryState = {
  library: Library | undefined
  commit: string | undefined
  syncedAt: string | undefined
  syncing: boolean
  problem: SyncProblem | undefined
  hasToken: boolean
  connect: (token: string) => Promise<void>
  disconnect: () => Promise<void>
  refresh: () => void
}

export const LibraryContext = createContext<LibraryState | undefined>(undefined)

export function useLibrary(): LibraryState {
  const state = useContext(LibraryContext)
  if (!state) throw new Error('useLibrary must be used inside LibraryProvider')
  return state
}
