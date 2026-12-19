import type { Note } from '../library/types'

export type SortOrder = 'nazev' | 'nejnovejsi'

export type Snippet = {
  before: string
  match: string
  after: string
}

export type NoteMatch = {
  note: Note
  snippet: Snippet | undefined
}

const collator = new Intl.Collator('cs')
const COMBINING_MARKS = /\p{M}/gu
const MARKDOWN_SYMBOLS = /[#*_`|>[\]]+|-{2,}/g
const SNIPPET_BEFORE = 40
const SNIPPET_AFTER = 90

export function normalize(text: string): string {
  return text.normalize('NFD').replace(COMBINING_MARKS, '').toLowerCase()
}

function byOrder(sort: SortOrder) {
  return (a: Note, b: Note) =>
    sort === 'nejnovejsi'
      ? b.updated.localeCompare(a.updated) || collator.compare(a.title, b.title)
      : collator.compare(a.title, b.title)
}

function startOfNextWord(text: string, index: number, limit: number): number {
  if (index === 0 || text[index - 1] === ' ') return index
  const space = text.indexOf(' ', index)
  return space >= 0 && space < limit ? space + 1 : index
}

function snippetOf(body: string, token: string): Snippet | undefined {
  const plain = body.replace(MARKDOWN_SYMBOLS, ' ').replace(/\s+/g, ' ').trim()
  let normalized = ''
  const plainIndex: number[] = []
  for (let index = 0; index < plain.length; index++) {
    for (const char of normalize(plain[index])) {
      normalized += char
      plainIndex.push(index)
    }
  }
  const at = normalized.indexOf(token)
  if (at < 0) return undefined
  const start = plainIndex[at]
  const end = plainIndex[at + token.length - 1] + 1
  const from = startOfNextWord(plain, Math.max(0, start - SNIPPET_BEFORE), start)
  const to = Math.min(plain.length, end + SNIPPET_AFTER)
  return {
    before: `${from > 0 ? '…' : ''}${plain.slice(from, start)}`,
    match: plain.slice(start, end),
    after: `${plain.slice(end, to)}${to < plain.length ? '…' : ''}`,
  }
}

export function searchNotes(notes: Note[], query: string, tags: string[], sort: SortOrder): NoteMatch[] {
  const tokens = normalize(query).split(/\s+/).filter(Boolean)
  const titleMatches = (note: Note) => tokens.length > 0 && tokens.every((token) => normalize(note.title).includes(token))
  const matches = notes.filter((note) => {
    if (tags.length > 0 && !note.tags.some((tag) => tags.includes(tag))) return false
    const text = normalize(`${note.title} ${note.tags.join(' ')} ${note.body}`)
    return tokens.every((token) => text.includes(token))
  })
  return matches
    .toSorted((a, b) => Number(titleMatches(b)) - Number(titleMatches(a)) || byOrder(sort)(a, b))
    .map((note) => ({
      note,
      snippet: tokens.length > 0 && !titleMatches(note) ? snippetOf(note.body, tokens[0]) : undefined,
    }))
}
