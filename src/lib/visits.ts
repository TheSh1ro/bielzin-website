import { backendConfigured, publicRpc } from './supabase'

type Visitor = { id: string }

function getVisitor() {
  return new Promise<Visitor>((resolve, reject) => {
    const request = indexedDB.open('bielzin', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('profile')
    request.onerror = () => reject(request.error)
    request.onblocked = () => reject(new Error('Armazenamento bloqueado.'))
    request.onsuccess = () => {
      const db = request.result
      try {
        const transaction = db.transaction('profile', 'readwrite')
        const store = transaction.objectStore('profile')
        let visitor: Visitor
        transaction.onabort = () => {
          db.close()
          reject(transaction.error)
        }
        transaction.oncomplete = () => {
          db.close()
          resolve(visitor)
        }
        const read = store.get('visitor')
        read.onsuccess = () => {
          try {
            if (read.result) {
              visitor = read.result as Visitor
              return
            }
            visitor = { id: crypto.randomUUID() }
            store.put(visitor, 'visitor')
          } catch {
            transaction.abort()
          }
        }
      } catch (error) {
        db.close()
        reject(error)
      }
    }
  })
}

export type PublicScreen = 'home' | 'guide'

function externalReferrer() {
  if (!document.referrer) return null
  try {
    const url = new URL(document.referrer)
    if (!['http:', 'https:'].includes(url.protocol) || url.hostname === location.hostname)
      return null
    return url.hostname.toLowerCase().replace(/\.$/, '')
  } catch {
    return null
  }
}

export async function visitIdentity() {
  const visitor = await getVisitor().catch(() => undefined)
  return { id: visitor?.id, event: crypto.randomUUID() }
}

export async function recordSiteVisit(
  screen: PublicScreen | 'admin_login',
): Promise<number | undefined> {
  if (!backendConfigured) return
  const fallback = () => (screen === 'admin_login' ? undefined : readVisitCount())

  try {
    const visit = await visitIdentity()
    if (!visit.id) return fallback()
    const response = await fetch('/api/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...visit, screen, referrerHost: externalReferrer() }),
      keepalive: true,
      signal: AbortSignal.timeout(6000),
    })
    if (!response.ok) return fallback()
    const count: unknown = await response.json()
    if (typeof count !== 'number') return fallback()
    return count
  } catch {
    return fallback()
  }
}

function readVisitCount() {
  return publicRpc<number>('get_visit_count').catch(() => undefined)
}
