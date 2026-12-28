export type Topic = {
  id: string
  name: string
  email: string
  kind: string
  subject: string
  updated: number
  closed: number
  unread: number
}
export type Account = {
  user: { id: string; owner: number; name: string; email: string }
  topics: Topic[]
  saved: string[]
}
export type Message = { id: number; body: string; owner: number; sent: number }
export class SignedOut extends Error {}
export async function api<T = void>(
  action: string,
  fields: Record<string, unknown> = {},
): Promise<T> {
  const response = await fetch('/api/inbox', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
    body: JSON.stringify({ action, ...fields }),
    signal: AbortSignal.timeout(18000),
  })
  if (!response.headers.get('content-type')?.includes('application/json'))
    throw Error('The inbox is unavailable. Try again shortly.')
  const result = await response.json()
  if (!response.ok) {
    if (response.status === 401) throw new SignedOut(result.error)
    throw Error(result.error || 'Please try again.')
  }
  return result
}
