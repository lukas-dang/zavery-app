import { Check } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { Note } from '../library/types'
import { searchNotes } from '../notes/search'
import { SearchField } from '../ui/SearchField'
import { type HomeLayout, type HomeSection, placeNote, removeNote, sectionOfNote } from './homeLayout'
import type { ChangeLayout } from './useHomeLayout'

type Props = {
  section: HomeSection
  layout: HomeLayout
  notes: Note[]
  changeLayout: ChangeLayout
  onClose: () => void
}

export function NotePicker({ section, layout, notes, changeLayout, onClose }: Props) {
  const [query, setQuery] = useState('')
  const matches = searchNotes(notes, query, [], 'nazev')

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [onClose])

  function toggle(noteId: string) {
    changeLayout((current) => {
      const target = current.sections.find((candidate) => candidate.id === section.id)
      if (!target) return current
      return target.noteIds.includes(noteId) ? removeNote(current, noteId) : placeNote(current, noteId, target.id, target.noteIds.length)
    })
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Poznámky v sekci ${section.title}`}
      className="fixed inset-0 z-30 flex flex-col bg-zinc-50 dark:bg-zinc-950"
    >
      <div className="border-b border-zinc-200 pt-[env(safe-area-inset-top)] dark:border-zinc-800">
        <div className="mx-auto flex h-14 max-w-2xl items-center gap-3 px-4">
          <h2 className="min-w-0 flex-1 truncate font-semibold">Do sekce „{section.title}“</h2>
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-full bg-teal-700 px-4 text-sm font-semibold text-white active:bg-teal-800 dark:bg-teal-500 dark:text-zinc-950"
          >
            Hotovo
          </button>
        </div>
        <div className="mx-auto max-w-2xl px-4 pb-3">
          <SearchField value={query} onChange={setQuery} placeholder="Hledat poznámku" />
        </div>
      </div>

      <ul className="mx-auto w-full max-w-2xl flex-1 overflow-y-auto px-2 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
        {matches.map(({ note }) => {
          const placedIn = sectionOfNote(layout, note.id)
          const checked = placedIn?.id === section.id
          return (
            <li key={note.id}>
              <button
                type="button"
                aria-pressed={checked}
                onClick={() => toggle(note.id)}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-zinc-100/60 active:bg-zinc-100 dark:hover:bg-zinc-900/60 dark:active:bg-zinc-900"
              >
                <span
                  className={`grid size-6 shrink-0 place-items-center rounded-md border-2 ${
                    checked
                      ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-500 dark:text-zinc-950'
                      : 'border-zinc-300 dark:border-zinc-600'
                  }`}
                >
                  {checked && <Check className="size-4" aria-hidden />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 font-medium">{note.title}</span>
                  {placedIn && !checked && (
                    <span className="block truncate text-xs text-zinc-500">
                      Teď v sekci „{placedIn.title}“, klepnutím ji přesuneš sem
                    </span>
                  )}
                </span>
              </button>
            </li>
          )
        })}
        {matches.length === 0 && <li className="px-3 py-8 text-center text-zinc-500">Nic nenalezeno.</li>}
      </ul>
    </div>
  )
}
