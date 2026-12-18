import { LoaderCircle } from 'lucide-react'
import { useLibrary } from '../library/libraryContext'

export function NoData() {
  const { syncing, refresh } = useLibrary()

  if (syncing) {
    return (
      <p className="flex items-center justify-center gap-2 py-16 text-zinc-500">
        <LoaderCircle className="size-5 animate-spin" aria-hidden />
        Stahuji poznámky
      </p>
    )
  }

  return (
    <div className="py-16 text-center text-zinc-500">
      <p>Poznámky zatím nejsou stažené.</p>
      <button type="button" onClick={refresh} className="mt-3 font-medium text-teal-700 dark:text-teal-400">
        Zkusit znovu
      </button>
    </div>
  )
}
