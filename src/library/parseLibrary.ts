import { parse } from 'yaml'
import { NOTES_DIR, TAGS_FILE } from '../config'
import type { Library, Note } from './types'

const NOTE_FILE = new RegExp(`^${NOTES_DIR}([^/]+)\\.md$`)
const FRONT_MATTER = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export function isLibraryFile(path: string): boolean {
  return path === TAGS_FILE || NOTE_FILE.test(path)
}

function isStringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function parseYaml(text: string): unknown {
  try {
    return parse(text)
  } catch {
    return undefined
  }
}

export function parseNote(id: string, text: string): Note | undefined {
  const match = FRONT_MATTER.exec(text)
  if (!match) return undefined
  const meta = parseYaml(match[1])
  if (typeof meta !== 'object' || meta === null) return undefined
  const { title, tags, updated } = meta as Record<string, unknown>
  if (typeof title !== 'string' || !isStringList(tags) || typeof updated !== 'string' || !ISO_DATE.test(updated)) {
    return undefined
  }
  return { id, title, tags, updated, body: match[2].trim() }
}

export function parseTags(text: string): string[] {
  const tags = parseYaml(text)
  return isStringList(tags) ? tags : []
}

export function libraryFromFiles(files: Record<string, string>): Library {
  const notes: Note[] = []
  const skippedFiles: string[] = []
  for (const [path, text] of Object.entries(files)) {
    const id = NOTE_FILE.exec(path)?.[1]
    if (id === undefined) continue
    const note = parseNote(id, text)
    if (note) notes.push(note)
    else skippedFiles.push(path)
  }
  return { notes, tags: parseTags(files[TAGS_FILE] ?? ''), skippedFiles }
}
