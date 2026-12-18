export type Note = {
  id: string
  title: string
  tags: string[]
  updated: string
  body: string
}

export type Library = {
  notes: Note[]
  tags: string[]
  skippedFiles: string[]
}

export type FileShas = Record<string, string>

export type Snapshot = {
  commit: string
  files: Record<string, { sha: string; text: string }>
  syncedAt: string
}
