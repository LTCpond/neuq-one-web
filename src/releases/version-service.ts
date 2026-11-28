import { manifestSource, maxManifestBytes, parseManifest, type Release } from './manifest.ts'

const cacheKey = 'neuq-one:release-manifest:v1'
const freshFor = 5 * 60_000
const keepFor = 7 * 24 * 60 * 60_000

type CacheStorage = Pick<Storage, 'getItem' | 'setItem'>
type Snapshot = { releases: Release[]; fetchedAt: number }
export type VersionState = {
  status: 'loading' | 'ready' | 'cached' | 'unavailable'
  releases: Release[]
}

function readCache(storage: CacheStorage | undefined, now: number): Snapshot | undefined {
  try {
    const cached = storage?.getItem(cacheKey)
    if (!cached || cached.length > maxManifestBytes * 2) return
    const { manifest, fetchedAt }: { manifest: unknown; fetchedAt: unknown } = JSON.parse(cached)
    if (typeof fetchedAt !== 'number' || !Number.isSafeInteger(fetchedAt) ||
        fetchedAt > now || now - fetchedAt > keepFor) return
    return { releases: parseManifest(manifest), fetchedAt }
  } catch {
    // Storage can be unavailable, and old or corrupted entries are safe to ignore.
  }
}

async function readManifestBody(response: Response): Promise<unknown> {
  const reader = response.body?.getReader()
  if (!reader) throw new Error('版本清单没有响应内容')
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let bytes = 0
  let text = ''
  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) return JSON.parse(text + decoder.decode())
      bytes += value.byteLength
      if (bytes > maxManifestBytes) throw new Error('版本清单超出大小限制')
      text += decoder.decode(value, { stream: true })
    }
  } catch (error) {
    void reader.cancel().catch(() => {})
    throw error
  } finally {
    reader.releaseLock()
  }
}

export async function loadVersions({
  storage,
  onCached,
  request = fetch,
  now = Date.now,
  timeoutMs = 4_000,
}: {
  storage?: CacheStorage
  onCached?: (releases: Release[]) => void
  request?: typeof fetch
  now?: () => number
  timeoutMs?: number
} = {}): Promise<VersionState> {
  const cached = readCache(storage, now())
  if (cached && now() - cached.fetchedAt < freshFor) {
    return { status: 'ready', releases: cached.releases }
  }
  if (cached) onCached?.(cached.releases)

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await request(manifestSource, {
      mode: 'cors', credentials: 'omit', redirect: 'error', cache: 'no-cache',
      signal: controller.signal,
    })
    if (!response.ok || !/^application\/json(?:;|$)/i.test(response.headers.get('content-type') ?? '')) {
      throw new Error('版本清单响应无效')
    }
    const manifest = await readManifestBody(response)
    const releases = parseManifest(manifest)
    try {
      storage?.setItem(cacheKey, JSON.stringify({ fetchedAt: now(), manifest }))
    } catch {
      // The validated response is still usable when the browser declines storage.
    }
    return { status: 'ready', releases }
  } catch {
    return cached
      ? { status: 'cached', releases: cached.releases }
      : { status: 'unavailable', releases: [] }
  } finally {
    clearTimeout(timer)
  }
}
