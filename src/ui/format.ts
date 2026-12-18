const dateFormat = new Intl.DateTimeFormat('cs-CZ', { day: 'numeric', month: 'numeric', year: 'numeric' })
const relativeFormat = new Intl.RelativeTimeFormat('cs', { numeric: 'auto' })
const pluralRules = new Intl.PluralRules('cs')
const NOTE_FORMS: Partial<Record<Intl.LDMLPluralRule, string>> = { one: 'poznámka', few: 'poznámky' }

export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  return dateFormat.format(new Date(year, month - 1, day))
}

export function formatSince(isoTime: string, now: number): string {
  const minutes = Math.round((Date.parse(isoTime) - now) / 60_000)
  if (minutes > -1) return 'právě teď'
  if (minutes > -60) return relativeFormat.format(minutes, 'minute')
  const hours = Math.round(minutes / 60)
  if (hours > -24) return relativeFormat.format(hours, 'hour')
  return relativeFormat.format(Math.round(hours / 24), 'day')
}

export function countNotes(count: number): string {
  return `${count} ${NOTE_FORMS[pluralRules.select(count)] ?? 'poznámek'}`
}
