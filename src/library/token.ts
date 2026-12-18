const KEY = 'zavery-app/github-token'

export function loadToken(): string | undefined {
  return localStorage.getItem(KEY) ?? undefined
}

export function saveToken(token: string): void {
  localStorage.setItem(KEY, token)
}

export function removeToken(): void {
  localStorage.removeItem(KEY)
}
