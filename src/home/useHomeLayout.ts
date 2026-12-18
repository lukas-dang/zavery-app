import { useEffect, useState } from 'react'
import type { HomeLayout } from './homeLayout'
import { loadHomeLayout, saveHomeLayout } from './homeLayoutStorage'

export type ChangeLayout = (edit: (layout: HomeLayout) => HomeLayout) => void

export function useHomeLayout(): { layout: HomeLayout; changeLayout: ChangeLayout } {
  const [layout, setLayout] = useState(loadHomeLayout)

  useEffect(() => {
    saveHomeLayout(layout)
  }, [layout])

  return { layout, changeLayout: setLayout }
}
