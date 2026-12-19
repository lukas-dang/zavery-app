import { Link, useParams } from 'react-router'
import { useLibrary } from '../library/libraryContext'
import { formatDate } from '../ui/format'
import { SyncButton } from '../ui/HeaderActions'
import { NoData } from '../ui/NoData'
import { ScreenHeader } from '../ui/ScreenHeader'
import { NoteBody } from './NoteBody'
import { tagChipClass } from './tagChip'

export function NoteScreen() {
  const { noteId } = useParams()
  const { library } = useLibrary()
  const note = library?.notes.find((candidate) => candidate.id === noteId)

  return (
    <>
      <ScreenHeader back actions={<SyncButton />} />
      <main className="mx-auto max-w-2xl px-4 py-4">
        {!library && <NoData />}
        {library && !note && (
          <div className="py-16 text-center text-zinc-500">
            <p>Tahle poznámka už v repu není.</p>
            <Link to="/vse" className="mt-3 inline-block font-medium text-teal-700 dark:text-teal-400">
              Všechny poznámky
            </Link>
          </div>
        )}
        {note && (
          <article>
            <h1 className="text-2xl font-bold leading-tight">{note.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-zinc-500">
              {note.tags.map((tag) => (
                <Link key={tag} to={`/vse?tag=${encodeURIComponent(tag)}`} className={tagChipClass(false)}>
                  {tag}
                </Link>
              ))}
              <span>upraveno {formatDate(note.updated)}</span>
            </div>
            <div className="mt-5">
              <NoteBody text={note.body} />
            </div>
          </article>
        )}
      </main>
    </>
  )
}
