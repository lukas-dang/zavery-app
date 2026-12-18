import type { FileShas } from './types'

export type SyncPlan = {
  download: string[]
  remove: string[]
}

export function planSync(local: FileShas, remote: FileShas): SyncPlan {
  return {
    download: Object.keys(remote).filter((path) => local[path] !== remote[path]),
    remove: Object.keys(local).filter((path) => !(path in remote)),
  }
}
