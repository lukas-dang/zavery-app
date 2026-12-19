import {
  closestCenter,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  pointerWithin,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type DroppableContainer,
} from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, Plus, Trash, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { Note } from '../library/types'
import { IconButton } from '../ui/IconButton'
import {
  addSection,
  type HomeLayout,
  type HomeSection,
  moveSection,
  placeNote,
  removeNote,
  removeSection,
  renameSection,
  sectionOfNote,
} from './homeLayout'
import { NotePicker } from './NotePicker'
import type { ChangeLayout } from './useHomeLayout'

type DragItem =
  | { type: 'section'; sectionId: string }
  | { type: 'note'; noteId: string; sectionId: string }
  | { type: 'section-notes'; sectionId: string }

const sectionKey = (sectionId: string) => `section:${sectionId}`
const noteKey = (noteId: string) => `note:${noteId}`
const sectionNotesKey = (sectionId: string) => `section-notes:${sectionId}`

function dragItemOf(target: { data: { current?: unknown } } | null | undefined): DragItem | undefined {
  return target?.data.current as DragItem | undefined
}

function containersOfType(containers: DroppableContainer[], type: DragItem['type']): DroppableContainer[] {
  return containers.filter((container) => dragItemOf(container)?.type === type)
}

const collisionDetection: CollisionDetection = (args) => {
  if (dragItemOf(args.active)?.type === 'section') {
    return closestCenter({ ...args, droppableContainers: containersOfType(args.droppableContainers, 'section') })
  }
  const notes = containersOfType(args.droppableContainers, 'note')
  const [zone] = pointerWithin({ ...args, droppableContainers: containersOfType(args.droppableContainers, 'section-notes') })
  if (!zone) return closestCenter({ ...args, droppableContainers: notes })
  const zoneSectionId = dragItemOf(args.droppableContainers.find((container) => container.id === zone.id))?.sectionId
  const notesInZone = notes.filter((container) => dragItemOf(container)?.sectionId === zoneSectionId)
  return notesInZone.length > 0 ? closestCenter({ ...args, droppableContainers: notesInZone }) : [zone]
}

type Props = {
  layout: HomeLayout
  notes: Note[]
  notesById: Map<string, Note>
  changeLayout: ChangeLayout
}

export function HomeEditor({ layout, notes, notesById, changeLayout }: Props) {
  const [dragged, setDragged] = useState<DragItem>()
  const [pickerSectionId, setPickerSectionId] = useState<string>()
  const [newSectionId, setNewSectionId] = useState<string>()
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const pickerSection = layout.sections.find((section) => section.id === pickerSectionId)
  const closePicker = useCallback(() => setPickerSectionId(undefined), [])

  function titleOf(item: DragItem): string {
    if (item.type === 'note') return notesById.get(item.noteId)?.title ?? 'Smazaná poznámka'
    return layout.sections.find((section) => section.id === item.sectionId)?.title ?? ''
  }

  function handleDragStart({ active }: DragStartEvent) {
    setDragged(dragItemOf(active))
  }

  function handleDragOver({ active, over }: DragOverEvent) {
    const item = dragItemOf(active)
    const target = dragItemOf(over)
    if (item?.type !== 'note' || !target || target.type === 'section') return
    if (sectionOfNote(layout, item.noteId)?.id === target.sectionId) return
    const targetSection = layout.sections.find((section) => section.id === target.sectionId)
    if (!targetSection) return
    const index = target.type === 'note' ? targetSection.noteIds.indexOf(target.noteId) : targetSection.noteIds.length
    changeLayout((current) => placeNote(current, item.noteId, target.sectionId, index))
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    setDragged(undefined)
    const item = dragItemOf(active)
    const target = dragItemOf(over)
    if (item?.type === 'section' && target?.type === 'section') {
      const toIndex = layout.sections.findIndex((section) => section.id === target.sectionId)
      changeLayout((current) => moveSection(current, item.sectionId, toIndex))
    }
    if (item?.type === 'note' && target?.type === 'note') {
      const section = sectionOfNote(layout, item.noteId)
      if (!section || section.id !== target.sectionId) return
      const toIndex = section.noteIds.indexOf(target.noteId)
      changeLayout((current) => placeNote(current, item.noteId, section.id, toIndex))
    }
  }

  function addNewSection() {
    const id = crypto.randomUUID()
    changeLayout((current) => addSection(current, { id, title: 'Nová sekce', noteIds: [] }))
    setNewSectionId(id)
  }

  function confirmRemoveSection(section: HomeSection) {
    const question =
      section.noteIds.length > 0
        ? `Smazat sekci „${section.title}“? Poznámky zmizí jen z homepage, ve Vše zůstanou.`
        : `Smazat sekci „${section.title}“?`
    if (window.confirm(question)) changeLayout((current) => removeSection(current, section.id))
  }

  return (
    <div className="space-y-4">
      <p className="px-1 text-sm text-zinc-500">
        Pořadí sekcí i poznámek měníš přetažením za úchyt{' '}
        <GripVertical className="inline size-4 align-text-bottom" aria-hidden />. Změny se ukládají hned.
      </p>

      <DndContext
        sensors={sensors}
        collisionDetection={collisionDetection}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setDragged(undefined)}
      >
        <SortableContext items={layout.sections.map((section) => sectionKey(section.id))} strategy={verticalListSortingStrategy}>
          <div className="space-y-4">
            {layout.sections.map((section) => (
              <EditableSection
                key={section.id}
                section={section}
                notesById={notesById}
                isNew={section.id === newSectionId}
                onRename={(title) => changeLayout((current) => renameSection(current, section.id, title))}
                onRemove={() => confirmRemoveSection(section)}
                onRemoveNote={(noteId) => changeLayout((current) => removeNote(current, noteId))}
                onAddNotes={() => setPickerSectionId(section.id)}
              />
            ))}
          </div>
        </SortableContext>
        <DragOverlay>
          {dragged && (
            <div className="flex items-center gap-2 rounded-xl bg-white px-3 py-3 font-medium shadow-lg ring-1 ring-zinc-200 dark:bg-zinc-800 dark:ring-zinc-700">
              <GripVertical className="size-5 text-zinc-400" aria-hidden />
              {titleOf(dragged)}
            </div>
          )}
        </DragOverlay>
      </DndContext>

      <button
        type="button"
        onClick={addNewSection}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-zinc-300 py-4 font-medium text-zinc-600 active:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:active:bg-zinc-900"
      >
        <Plus className="size-5" aria-hidden />
        Přidat sekci
      </button>

      {pickerSection && (
        <NotePicker
          section={pickerSection}
          layout={layout}
          notes={notes}
          changeLayout={changeLayout}
          onClose={closePicker}
        />
      )}
    </div>
  )
}

type DragHandleProps = Pick<ReturnType<typeof useSortable>, 'attributes' | 'listeners'> & { label: string }

function DragHandle({ label, attributes, listeners }: DragHandleProps) {
  return (
    <button
      type="button"
      {...attributes}
      {...listeners}
      aria-label={label}
      title={label}
      className="grid size-11 shrink-0 cursor-grab touch-none place-items-center rounded-full text-zinc-400 active:cursor-grabbing active:bg-zinc-100 dark:active:bg-zinc-800"
    >
      <GripVertical className="size-5" aria-hidden />
    </button>
  )
}

type EditableSectionProps = {
  section: HomeSection
  notesById: Map<string, Note>
  isNew: boolean
  onRename: (title: string) => void
  onRemove: () => void
  onRemoveNote: (noteId: string) => void
  onAddNotes: () => void
}

function EditableSection({ section, notesById, isNew, onRename, onRemove, onRemoveNote, onAddNotes }: EditableSectionProps) {
  const sortable = useSortable({ id: sectionKey(section.id), data: { type: 'section', sectionId: section.id } satisfies DragItem })
  const notesZone = useDroppable({
    id: sectionNotesKey(section.id),
    data: { type: 'section-notes', sectionId: section.id } satisfies DragItem,
  })
  const titleInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!isNew) return
    titleInput.current?.focus()
    titleInput.current?.select()
  }, [isNew])

  return (
    <section
      ref={sortable.setNodeRef}
      style={{ transform: CSS.Translate.toString(sortable.transform), transition: sortable.transition }}
      className={`overflow-hidden rounded-2xl bg-white ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-800 ${
        sortable.isDragging ? 'opacity-40' : ''
      }`}
    >
      <div className="flex items-center gap-1 border-b border-zinc-200 p-1 dark:border-zinc-800">
        <DragHandle label={`Přesunout sekci ${section.title}`} attributes={sortable.attributes} listeners={sortable.listeners} />
        <input
          ref={titleInput}
          value={section.title}
          onChange={(event) => onRename(event.target.value)}
          aria-label="Název sekce"
          placeholder="Název sekce"
          className="min-w-0 flex-1 rounded-lg bg-transparent px-2 py-2 font-semibold text-ellipsis outline-none focus:bg-zinc-100 dark:focus:bg-zinc-800"
        />
        <IconButton label={`Smazat sekci ${section.title}`} onClick={onRemove}>
          <Trash />
        </IconButton>
      </div>

      <SortableContext items={section.noteIds.map(noteKey)} strategy={verticalListSortingStrategy}>
        <ul ref={notesZone.setNodeRef} className="min-h-12 p-1">
          {section.noteIds.map((noteId) => (
            <EditableNote
              key={noteId}
              noteId={noteId}
              sectionId={section.id}
              title={notesById.get(noteId)?.title}
              onRemove={() => onRemoveNote(noteId)}
            />
          ))}
          {section.noteIds.length === 0 && (
            <li className="px-3 py-3 text-sm text-zinc-500">Prázdná sekce. Přidej poznámky, nebo sem nějakou přetáhni.</li>
          )}
        </ul>
      </SortableContext>

      <button
        type="button"
        onClick={onAddNotes}
        className="flex w-full items-center gap-6 border-t border-zinc-200 px-4 py-3 font-medium text-teal-700 active:bg-zinc-100 dark:border-zinc-800 dark:text-teal-400 dark:active:bg-zinc-800"
      >
        <Plus className="size-5" aria-hidden />
        Přidat poznámky
      </button>
    </section>
  )
}

type EditableNoteProps = {
  noteId: string
  sectionId: string
  title: string | undefined
  onRemove: () => void
}

function EditableNote({ noteId, sectionId, title, onRemove }: EditableNoteProps) {
  const sortable = useSortable({ id: noteKey(noteId), data: { type: 'note', noteId, sectionId } satisfies DragItem })
  const name = title ?? 'Smazaná poznámka'

  return (
    <li
      ref={sortable.setNodeRef}
      style={{ transform: CSS.Translate.toString(sortable.transform), transition: sortable.transition }}
      className={`flex items-center gap-1 rounded-xl bg-white dark:bg-zinc-900 ${sortable.isDragging ? 'opacity-40' : ''}`}
    >
      <DragHandle label={`Přesunout ${name}`} attributes={sortable.attributes} listeners={sortable.listeners} />
      <span className={`min-w-0 flex-1 truncate px-2 ${title ? '' : 'italic text-zinc-500'}`}>{name}</span>
      <IconButton label={`Odebrat ${name} z homepage`} onClick={onRemove}>
        <X />
      </IconButton>
    </li>
  )
}
