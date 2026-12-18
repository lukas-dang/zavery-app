import { useSearchParams } from 'react-router'
import { useLibrary } from '../library/libraryContext'
import { countNotes } from '../ui/format'
import { SettingsLink, SyncButton } from '../ui/HeaderActions'
import { NoData } from '../ui/NoData'
import { ScreenHeader } from '../ui/ScreenHeader'
import { SearchField } from '../ui/SearchField'
import { NoteListItem } from './NoteListItem'
import { searchNotes, type SortOrder } from './search'

const SORT_OPTIONS: { value: SortOrder; label: string }[] = [
  { value: 'nazev', label: 'Název' },
  { value: 'nejnovejsi', label: 'Nejnovější' },
]

type Filters = {
  query: string
  tags: string[]
  sort: SortOrder
}

function filtersToParams({ query, tags, sort }: Filters): URLSearchParams {
  const params = new URLSearchParams()
  if (query) params.set('q', query)
  for (const tag of tags) params.append('tag', tag)
  if (sort !== 'nazev') params.set('razeni', sort)
  return params
}

export function AllNotesScreen() {
  const { library } = useLibrary()
  const [params, setParams] = useSearchParams()
  const filters: Filters = {
    query: params.get('q') ?? '',
    tags: params.getAll('tag'),
    sort: params.get('razeni') === 'nejnovejsi' ? 'nejnovejsi' : 'nazev',
  }
  const matches = library ? searchNotes(library.notes, filters.query, filters.tags, filters.sort) : []

  function changeFilters(change: Partial<Filters>) {
    setParams(filtersToParams({ ...filters, ...change }), { replace: true })
  }

  function toggleTag(tag: string) {
    changeFilters({ tags: filters.tags.includes(tag) ? filters.tags.filter((t) => t !== tag) : [...filters.tags, tag] })
  }

  return (
    <>
      <ScreenHeader
        title="Všechny poznámky"
        actions={
          <>
            <SyncButton />
            <SettingsLink />
          </>
        }
      >
        <div className="mx-auto max-w-2xl space-y-2 px-4 pb-3">
          <SearchField value={filters.query} onChange={(query) => changeFilters({ query })} placeholder="Hledat v poznámkách" />
          {library && library.tags.length > 0 && (
            <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none]">
              {library.tags.map((tag) => {
                const selected = filters.tags.includes(tag)
                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleTag(tag)}
                    className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-medium ${
                      selected
                        ? 'bg-teal-700 text-white dark:bg-teal-500 dark:text-zinc-950'
                        : 'bg-white text-zinc-700 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-800'
                    }`}
                  >
                    {tag}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </ScreenHeader>

      <main className="mx-auto max-w-2xl px-4 py-3">
        {!library ? (
          <NoData />
        ) : (
          <>
            <div className="mb-2 flex items-center justify-between gap-3 px-1">
              <p className="text-sm text-zinc-500">{countNotes(matches.length)}</p>
              <div role="group" aria-label="Řazení" className="flex rounded-lg bg-zinc-200/70 p-0.5 text-sm dark:bg-zinc-800">
                {SORT_OPTIONS.map(({ value, label }) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={filters.sort === value}
                    onClick={() => changeFilters({ sort: value })}
                    className={`rounded-md px-2.5 py-1 ${
                      filters.sort === value ? 'bg-white font-medium shadow-sm dark:bg-zinc-700' : 'text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {matches.length === 0 ? (
              <div className="py-12 text-center text-zinc-500">
                <p>Nic nenalezeno.</p>
                <button
                  type="button"
                  onClick={() => changeFilters({ query: '', tags: [] })}
                  className="mt-3 font-medium text-teal-700 dark:text-teal-400"
                >
                  Zrušit hledání a filtry
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-zinc-200 overflow-hidden rounded-2xl bg-white ring-1 ring-zinc-200 dark:divide-zinc-800 dark:bg-zinc-900 dark:ring-zinc-800">
                {matches.map(({ note, snippet }) => (
                  <li key={note.id}>
                    <NoteListItem note={note} snippet={snippet} />
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </main>
    </>
  )
}
