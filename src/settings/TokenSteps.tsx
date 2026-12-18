import { ExternalLink } from 'lucide-react'
import { DATA_REPO } from '../config'

const TOKEN_FORM_URL = `https://github.com/settings/personal-access-tokens/new?${new URLSearchParams({
  name: 'Závěry',
  description: `Aplikace Závěry, jen čtení repa ${DATA_REPO.name}`,
  expires_in: '366',
  contents: 'read',
})}`

export function TokenSteps() {
  return (
    <ol className="list-decimal space-y-2 pl-5 text-zinc-700 dark:text-zinc-300">
      <li>
        <a
          href={TOKEN_FORM_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 font-medium text-teal-700 underline dark:text-teal-400"
        >
          Otevři předvyplněný formulář na GitHubu
          <ExternalLink className="size-4" aria-hidden />
        </a>
        . Název, platnost na rok a právo jen číst obsah jsou nastavené.
      </li>
      <li>
        V části <strong>Repository access</strong> zvol <strong>Only select repositories</strong> a vyber{' '}
        <strong>{DATA_REPO.name}</strong>.
      </li>
      <li>
        Klikni na <strong>Generate token</strong>, token zkopíruj a vlož ho sem.
      </li>
    </ol>
  )
}
