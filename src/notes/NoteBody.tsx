import Markdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { remarkKeepNumbersTogether } from './typography'

const COMPONENTS: Components = {
  table: ({ node: _node, ...props }) => (
    <div className="-mx-4 overflow-x-auto px-4">
      <table {...props} />
    </div>
  ),
}

export function NoteBody({ text }: { text: string }) {
  return (
    <div className="prose prose-zinc max-w-none dark:prose-invert prose-headings:font-semibold prose-h2:mt-8 prose-h2:text-xl prose-table:my-0 prose-table:text-sm prose-th:px-2 prose-th:py-1.5 prose-th:align-bottom prose-td:px-2 prose-td:py-1.5 prose-li:my-1">
      <Markdown remarkPlugins={[remarkGfm, remarkKeepNumbersTogether]} components={COMPONENTS}>
        {text}
      </Markdown>
    </div>
  )
}
