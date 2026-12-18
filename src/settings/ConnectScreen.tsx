import { DATA_REPO } from '../config'
import { TokenForm } from './TokenForm'
import { TokenSteps } from './TokenSteps'

export function ConnectScreen() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6 pt-[calc(2.5rem+env(safe-area-inset-top))] pb-[calc(2.5rem+env(safe-area-inset-bottom))]">
      <img src={`${import.meta.env.BASE_URL}icon-192.png`} alt="" className="size-16 rounded-2xl" />
      <h1 className="mt-6 text-3xl font-bold">Závěry</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        Tvoje ručně vybrané závěry. Aplikace je čte ze soukromého repa {DATA_REPO.owner}/{DATA_REPO.name} a potřebuje
        k tomu jednou token, který umí jen číst.
      </p>
      <div className="mt-8 space-y-6">
        <TokenSteps />
        <TokenForm />
      </div>
    </main>
  )
}
