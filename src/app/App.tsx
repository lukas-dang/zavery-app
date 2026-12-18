import { createHashRouter, Navigate, RouterProvider } from 'react-router'
import { HomeScreen } from '../home/HomeScreen'
import { LibraryProvider } from '../library/LibraryProvider'
import { AllNotesScreen } from '../notes/AllNotesScreen'
import { NoteScreen } from '../notes/NoteScreen'
import { SettingsScreen } from '../settings/SettingsScreen'
import { AppShell } from './AppShell'

const router = createHashRouter([
  {
    element: <AppShell />,
    children: [
      { index: true, element: <HomeScreen /> },
      { path: 'vse', element: <AllNotesScreen /> },
      { path: 'poznamka/:noteId', element: <NoteScreen /> },
      { path: 'nastaveni', element: <SettingsScreen /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])

export function App() {
  return (
    <LibraryProvider>
      <RouterProvider router={router} />
    </LibraryProvider>
  )
}
