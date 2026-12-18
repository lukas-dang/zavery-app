export type HomeSection = {
  id: string
  title: string
  noteIds: string[]
}

export type HomeLayout = {
  sections: HomeSection[]
}

export const EMPTY_LAYOUT: HomeLayout = { sections: [] }

export function addSection(layout: HomeLayout, section: HomeSection): HomeLayout {
  return { sections: [...layout.sections, section] }
}

export function renameSection(layout: HomeLayout, sectionId: string, title: string): HomeLayout {
  return { sections: layout.sections.map((section) => (section.id === sectionId ? { ...section, title } : section)) }
}

export function removeSection(layout: HomeLayout, sectionId: string): HomeLayout {
  return { sections: layout.sections.filter((section) => section.id !== sectionId) }
}

export function moveSection(layout: HomeLayout, sectionId: string, toIndex: number): HomeLayout {
  const moved = layout.sections.find((section) => section.id === sectionId)
  if (!moved) return layout
  const sections = layout.sections.filter((section) => section.id !== sectionId)
  sections.splice(toIndex, 0, moved)
  return { sections }
}

export function removeNote(layout: HomeLayout, noteId: string): HomeLayout {
  return {
    sections: layout.sections.map((section) =>
      section.noteIds.includes(noteId) ? { ...section, noteIds: section.noteIds.filter((id) => id !== noteId) } : section,
    ),
  }
}

export function placeNote(layout: HomeLayout, noteId: string, sectionId: string, index: number): HomeLayout {
  return {
    sections: removeNote(layout, noteId).sections.map((section) =>
      section.id === sectionId
        ? { ...section, noteIds: [...section.noteIds.slice(0, index), noteId, ...section.noteIds.slice(index)] }
        : section,
    ),
  }
}

export function sectionOfNote(layout: HomeLayout, noteId: string): HomeSection | undefined {
  return layout.sections.find((section) => section.noteIds.includes(noteId))
}
