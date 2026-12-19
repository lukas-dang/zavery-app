export function tagChipClass(selected: boolean): string {
  return `inline-flex h-9 shrink-0 items-center rounded-full px-3 text-sm font-medium ${
    selected
      ? 'bg-teal-700 text-white dark:bg-teal-500 dark:text-zinc-950'
      : 'bg-white text-zinc-700 ring-1 ring-zinc-200 hover:bg-zinc-50 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-800 dark:hover:bg-zinc-800'
  }`
}
