import { describe, expect, it } from 'vitest'
import { libraryFromFiles } from './parseLibrary'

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
})
