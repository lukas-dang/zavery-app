import { EMPTY_LAYOUT, type HomeLayout } from './homeLayout'

const KEY = 'zavery-app/home-layout'

type StoredLayout = {
  version: 1
  layout: HomeLayout
}

export function loadHomeLayout(): HomeLayout {
  const stored = localStorage.getItem(KEY)
  if (!stored) return EMPTY_LAYOUT
  try {
    const parsed = JSON.parse(stored) as StoredLayout
    return parsed.version === 1 ? parsed.layout : EMPTY_LAYOUT
  } catch {
    return EMPTY_LAYOUT
  }
}

export function saveHomeLayout(layout: HomeLayout): void {
  const stored: StoredLayout = { version: 1, layout }
  localStorage.setItem(KEY, JSON.stringify(stored))
}
