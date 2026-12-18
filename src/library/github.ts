import { DATA_REPO } from '../config'
import type { FileShas } from './types'

export class GitHubTokenError extends Error {}
export class GitHubUnavailableError extends Error {}

const REPO_API = `https://api.github.com/repos/${DATA_REPO.owner}/${DATA_REPO.name}`

async function request(token: string, path: string, accept: string): Promise<Response> {
  let response: Response
  try {
    response = await fetch(`${REPO_API}${path}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: accept, 'X-GitHub-Api-Version': '2022-11-28' },
      cache: 'no-store',
    })
  } catch {
    throw new GitHubUnavailableError('GitHub není dostupný')
  }
  const rateLimited = response.status === 403 && response.headers.get('x-ratelimit-remaining') === '0'
  if (!rateLimited && [401, 403, 404].includes(response.status)) {
    throw new GitHubTokenError(`GitHub odmítl token (${response.status})`)
  }
  if (!response.ok) {
    throw new GitHubUnavailableError(`GitHub odpověděl ${response.status}`)
  }
  return response
}

export async function fetchHeadCommit(token: string): Promise<string> {
  const response = await request(token, `/commits/${DATA_REPO.branch}`, 'application/vnd.github.sha')
  return (await response.text()).trim()
}

export async function fetchFileShas(token: string, commit: string): Promise<FileShas> {
  const response = await request(token, `/git/trees/${commit}?recursive=1`, 'application/vnd.github+json')
  const { tree } = (await response.json()) as { tree: { path: string; type: string; sha: string }[] }
  return Object.fromEntries(tree.filter((entry) => entry.type === 'blob').map((entry) => [entry.path, entry.sha]))
}

export async function fetchBlobText(token: string, sha: string): Promise<string> {
  const response = await request(token, `/git/blobs/${sha}`, 'application/vnd.github.raw+json')
  return response.text()
}
