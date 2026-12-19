import { Link } from 'react-router'
import type { Note } from '../library/types'
import { formatDate } from '../ui/format'
import type { Snippet } from './search'
import { TagLabel } from './TagLabel'

type Props = {
  note: Note
  snippet: Snippet | undefined
}

export function NoteListItem({ note, snippet }: Props) {
  return (
    <Link to={`/poznamka/${note.id}`} className="block px-4 py-3 hover:bg-zinc-50 active:bg-zinc-100 dark:hover:bg-zinc-800/60 dark:active:bg-zinc-800">
      <div className="flex items-baseline justify-between gap-3">
        <span className="line-clamp-2 min-w-0 font-medium">{note.title}</span>
        <time dateTime={note.updated} className="shrink-0 text-xs text-zinc-500">
          {formatDate(note.updated)}
        </time>
      </div>
      {snippet && (
        <p className="mt-1 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
          {snippet.before}
          <mark>{snippet.match}</mark>
          {snippet.after}
        </p>
      )}
      {note.tags.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-1">
          {note.tags.map((tag) => (
            <TagLabel key={tag} tag={tag} />
          ))}
        </div>
      )}
    </Link>
  )
}
