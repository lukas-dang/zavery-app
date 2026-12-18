import { createStore, del, get, set } from 'idb-keyval'
import type { Snapshot } from './types'

const store = createStore('zavery-app', 'snapshot')
const KEY = 'snapshot'

export const loadSnapshot = () => get<Snapshot>(KEY, store)
export const saveSnapshot = (snapshot: Snapshot) => set(KEY, snapshot, store)
export const clearSnapshot = () => del(KEY, store)
