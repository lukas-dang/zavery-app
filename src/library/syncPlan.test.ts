import { describe, expect, it } from 'vitest'
import { planSync } from './syncPlan'

describe('planSync', () => {
  it('downloads a note whose content changed in the repo and a note that is new there', () => {
    const plan = planSync({ 'poznamky/snidane.md': 'old' }, { 'poznamky/snidane.md': 'new', 'poznamky/beh.md': 'a1' })

    expect(plan.download.sort()).toEqual(['poznamky/beh.md', 'poznamky/snidane.md'])
  })

  it('removes a note that was deleted from the repo', () => {
    const plan = planSync({ 'poznamky/snidane.md': 'a1', 'poznamky/stara.md': 'b2' }, { 'poznamky/snidane.md': 'a1' })

    expect(plan.remove).toEqual(['poznamky/stara.md'])
  })

  it('keeps an unchanged note without downloading it again', () => {
    const plan = planSync({ 'poznamky/snidane.md': 'a1' }, { 'poznamky/snidane.md': 'a1' })

    expect(plan).toEqual({ download: [], remove: [] })
  })
})
