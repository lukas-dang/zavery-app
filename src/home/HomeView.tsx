import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import type { Note } from '../library/types'
import type { HomeLayout } from './homeLayout'

type Props = {
  layout: HomeLayout
  notesById: Map<string, Note>
  onBuild: () => void
}

export function HomeView({ layout, notesById, onBuild }: Props) {
  const sections = layout.sections
    .map((section) => ({ ...section, notes: section.noteIds.flatMap((id) => notesById.get(id) ?? []) }))
    .filter((section) => section.notes.length > 0)

  if (sections.length === 0) {
    return (
      <div className="py-12 text-center">
        <h2 className="text-lg font-semibold">Homepage je prázdná</h2>
        <p className="mx-auto mt-2 max-w-sm text-zinc-500">
          Vyber si poznámky, které chceš mít hned po ruce, a seskup je pod vlastní nadpisy.
        </p>
        <button
          type="button"
          onClick={onBuild}
          className="mt-6 rounded-full bg-teal-700 px-5 py-3 font-semibold text-white active:bg-teal-800 dark:bg-teal-500 dark:text-zinc-950"
        >
          Sestavit homepage
        </button>
        <Link to="/vse" className="mt-2 block py-3 font-medium text-teal-700 dark:text-teal-400">
          Projít všechny poznámky
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {sections.map((section) => (
        <section key={section.id} aria-labelledby={`sekce-${section.id}`}>
          <h2 id={`sekce-${section.id}`} className="mb-2 px-1 text-sm font-semibold text-zinc-500 dark:text-zinc-400">
            {section.title}
          </h2>
          <ul className="divide-y divide-zinc-200 overflow-hidden rounded-2xl bg-white ring-1 ring-zinc-200 dark:divide-zinc-800 dark:bg-zinc-900 dark:ring-zinc-800">
            {section.notes.map((note) => (
              <li key={note.id}>
                <Link
                  to={`/poznamka/${note.id}`}
                  className="flex min-h-14 items-center justify-between gap-3 px-4 py-3 hover:bg-zinc-50 active:bg-zinc-100 dark:hover:bg-zinc-800/60 dark:active:bg-zinc-800"
                >
                  <span className="min-w-0 font-medium">{note.title}</span>
                  <ChevronRight className="size-5 shrink-0 text-zinc-400" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
