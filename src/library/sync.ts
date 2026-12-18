import { fetchBlobText, fetchFileShas, fetchHeadCommit } from './github'
import { isLibraryFile } from './parseLibrary'
import { planSync } from './syncPlan'
import type { FileShas, Snapshot } from './types'

function libraryFileShas(shas: FileShas): FileShas {
  return Object.fromEntries(Object.entries(shas).filter(([path]) => isLibraryFile(path)))
}

export async function syncSnapshot(token: string, current: Snapshot | undefined): Promise<Snapshot> {
  const syncedAt = new Date().toISOString()
  const commit = await fetchHeadCommit(token)
  if (current?.commit === commit) return { ...current, syncedAt }

  const remote = libraryFileShas(await fetchFileShas(token, commit))
  const files = { ...current?.files }
  const local = Object.fromEntries(Object.entries(files).map(([path, file]) => [path, file.sha]))
  const plan = planSync(local, remote)
  const downloaded = await Promise.all(
    plan.download.map(async (path) => ({ path, sha: remote[path], text: await fetchBlobText(token, remote[path]) })),
  )
  for (const path of plan.remove) delete files[path]
  for (const { path, sha, text } of downloaded) files[path] = { sha, text }
  return { commit, files, syncedAt }
}
