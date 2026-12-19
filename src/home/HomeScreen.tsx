import { Pencil } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useLibrary } from '../library/libraryContext'
import { SettingsLink, SyncButton } from '../ui/HeaderActions'
import { IconButton } from '../ui/IconButton'
import { NoData } from '../ui/NoData'
import { ScreenHeader } from '../ui/ScreenHeader'
import { addSection } from './homeLayout'
import { HomeEditor } from './HomeEditor'
import { HomeView } from './HomeView'
import { useHomeLayout } from './useHomeLayout'

export function HomeScreen() {
  const { library } = useLibrary()
  const { layout, changeLayout } = useHomeLayout()
  const [editing, setEditing] = useState(false)
  const notesById = useMemo(() => new Map((library?.notes ?? []).map((note) => [note.id, note])), [library])

  function startEditing() {
    if (layout.sections.length === 0) {
      changeLayout((current) => addSection(current, { id: crypto.randomUUID(), title: 'Moje poznámky', noteIds: [] }))
    }
    setEditing(true)
  }

  return (
    <>
      <ScreenHeader
        title={editing ? 'Úprava homepage' : 'Závěry'}
        actions={
          editing ? (
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="mr-1 h-10 rounded-full bg-teal-700 px-4 text-sm font-semibold text-white active:bg-teal-800 dark:bg-teal-500 dark:text-zinc-950"
            >
              Hotovo
            </button>
          ) : (
            <>
              <IconButton label="Upravit homepage" onClick={startEditing}>
                <Pencil />
              </IconButton>
              <SyncButton />
              <SettingsLink />
            </>
          )
        }
      />
      <main className="mx-auto max-w-2xl px-4 py-4">
        {!library && <NoData />}
        {library && editing && (
          <HomeEditor layout={layout} notes={library.notes} notesById={notesById} changeLayout={changeLayout} />
        )}
        {library && !editing && <HomeView layout={layout} notesById={notesById} onBuild={startEditing} />}
      </main>
    </>
  )
}
