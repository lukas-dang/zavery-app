import { Search, X } from 'lucide-react'

type Props = {
  value: string
  onChange: (value: string) => void
  placeholder: string
}

export function SearchField({ value, onChange, placeholder }: Props) {
  return (
    <div className="flex h-11 items-center gap-2 rounded-xl bg-white px-3 ring-1 ring-zinc-200 focus-within:ring-2 focus-within:ring-teal-600 dark:bg-zinc-900 dark:ring-zinc-800">
      <Search className="size-5 shrink-0 text-zinc-400" aria-hidden />
      <input
        type="search"
        enterKeyHint="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="min-w-0 flex-1 self-stretch bg-transparent text-base outline-none placeholder:text-zinc-400 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button type="button" aria-label="Smazat hledání" onClick={() => onChange('')} className="-mr-3 grid size-11 shrink-0 place-items-center">
          <X className="size-5 text-zinc-400" />
        </button>
      )}
    </div>
  )
}
