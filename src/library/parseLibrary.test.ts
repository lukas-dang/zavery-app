import { describe, expect, it } from 'vitest'
import { isLibraryFile, libraryFromFiles } from './parseLibrary'

const SNIDANE = `---
title: Snídaně
tags: [jídlo]
updated: 2026-12-18
source:
  - zdravi/reference/snidane.md
source_commit: "8f60c6a"
---

Každý den stejná.
`

describe('libraryFromFiles', () => {
  it('reads a note in the data repo format into its id, title, tags, date and text', () => {
    const library = libraryFromFiles({ 'poznamky/snidane.md': SNIDANE, 'tagy.yml': '- jídlo\n' })

    expect(library.notes).toEqual([
      { id: 'snidane', title: 'Snídaně', tags: ['jídlo'], updated: '2026-12-18', body: 'Každý den stejná.' },
    ])
  })

  it('keeps the tag order of tagy.yml', () => {
    const library = libraryFromFiles({ 'tagy.yml': '- sport\n- jídlo\n- cestování\n' })

    expect(library.tags).toEqual(['sport', 'jídlo', 'cestování'])
  })

  it('reports a note without a valid header as skipped instead of showing it', () => {
    const library = libraryFromFiles({ 'poznamky/rozbita.md': 'Jen text bez hlavičky.', 'tagy.yml': '- jídlo\n' })

    expect(library).toMatchObject({ notes: [], skippedFiles: ['poznamky/rozbita.md'] })
  })
})

describe('isLibraryFile', () => {
  it('syncs only the tag list and the notes, not the repo tooling', () => {
    const paths = ['tagy.yml', 'poznamky/snidane.md', 'CLAUDE.md', 'kontrola.py', 'poznamky/obrazky/x.md']

    expect(paths.filter(isLibraryFile)).toEqual(['tagy.yml', 'poznamky/snidane.md'])
  })
})
