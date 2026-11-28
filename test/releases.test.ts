import assert from 'node:assert/strict'
import { test } from 'node:test'
import { manifestSource, maxManifestBytes, parseManifest } from '../src/releases/manifest.ts'
import { loadVersions } from '../src/releases/version-service.ts'

const releases = 'https://github.com/LTCpond/neuq-one/releases'
const hash = 'a'.repeat(64)

function apk(version: string, abi: string) {
  const filename = `neuq-one-v${version}-${abi}.apk`
  return {
    abi, filename,
    url: `https://download.neuq.one/releases/v${version}/${filename}`,
    fallbackUrl: `${releases}/download/v${version}/${filename}`,
    size: 27_000_000,
    sha256: hash,
  }
}

function release(version: string, prerelease = false) {
  return {
    version, prerelease,
    url: `${releases}/tag/v${version}`,
    changelog: ['改善考试安排'],
    updatedAt: '2026-11-28T12:00:00Z',
    downloads: ['x86_64', 'armeabi-v7a', 'arm64-v8a'].map(abi => apk(version, abi)),
  }
}

const stable = release('1.0.0')
const beta = release('1.1.0', true)
const manifest = { schemaVersion: 1, release: stable, prerelease: beta }

function memoryStorage() {
  const entries = new Map<string, string>()
  return {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => { entries.set(key, value) },
  }
}

async function offline(): Promise<Response> {
  throw new TypeError('network unavailable')
}

test('reads both channels and prefers stable and arm64 even when beta is newer', async () => {
  const result = await loadVersions({
    request: async (url, options) => {
      assert.equal(url, manifestSource)
      assert.equal(options?.mode, 'cors')
      assert.equal(options?.credentials, 'omit')
      return Response.json(manifest)
    },
  })
  assert.equal(result.status, 'ready')
  assert.deepEqual(result.releases.map(({ channel, tag }) => [channel, tag]), [
    ['stable', 'v1.0.0'], ['beta', 'v1.1.0'],
  ])
  const first = result.releases[0]
  assert.deepEqual(first.changelog, stable.changelog)
  assert.equal(first.date, stable.updatedAt)
  assert.deepEqual(first.downloads.map(item => item.abi), ['arm64-v8a', 'armeabi-v7a', 'x86_64'])
  assert.deepEqual(first.downloads[0], {
    abi: 'arm64-v8a', url: stable.downloads[2].url, fallbackUrl: stable.downloads[2].fallbackUrl,
    size: stable.downloads[2].size, sha256: hash,
  })
})

test('handles beta-only, stable-only, empty and legacy manifests', () => {
  assert.deepEqual(parseManifest({ ...manifest, release: null }).map(item => item.channel), ['beta'])
  assert.deepEqual(parseManifest({ ...manifest, prerelease: null }).map(item => item.channel), ['stable'])
  assert.deepEqual(parseManifest({ ...manifest, release: null, prerelease: null }), [])
  assert.deepEqual(parseManifest({ schemaVersion: 1, release: { version: stable.version, url: stable.url } }), [{
    channel: 'stable', tag: 'v1.0.0', pageUrl: stable.url, date: undefined, changelog: [], downloads: [],
  }])
})

test('rejects invalid schemas, version strings, channel flags and release URLs', () => {
  for (const response of [
    [], null, { schemaVersion: 1 }, { ...manifest, schemaVersion: 2 },
    { ...manifest, release: { ...stable, version: '1.00.0' } },
    { ...manifest, release: { ...stable, version: '1.0.0\n' } },
    { ...manifest, release: { ...stable, prerelease: true } },
    { ...manifest, release: { ...stable, url: beta.url } },
  ]) {
    assert.throws(() => parseManifest(response))
  }
})

test('uses the release page for missing APK metadata and only retains exact URLs supplied for usable APKs', () => {
  const { downloads: _, ...legacyBeta } = beta
  assert.deepEqual(parseManifest({ ...manifest, prerelease: legacyBeta })[1].downloads, [])

  const x86 = apk(stable.version, 'x86_64')
  const arm64 = apk(stable.version, 'arm64-v8a')
  const arm32 = apk(stable.version, 'armeabi-v7a')
  const parsed = parseManifest({ ...manifest, release: { ...stable, downloads: [
    x86, { ...x86 }, // A duplicate ABI is ambiguous.
    { ...arm64, url: arm64.url.replace('download.neuq.one', 'download.neuq.one.example.test'), size: -1, sha256: 'invalid' },
    { ...arm32, fallbackUrl: arm32.fallbackUrl + '?unrecognized=1' },
  ] } })[0]

  assert.deepEqual(parsed.downloads, [
    { abi: 'arm64-v8a', url: undefined, fallbackUrl: arm64.fallbackUrl, size: undefined, sha256: undefined },
    { abi: 'armeabi-v7a', url: arm32.url, fallbackUrl: undefined, size: arm32.size, sha256: hash },
  ])
  assert.deepEqual(parseManifest({ ...manifest, release: { ...stable, downloads: [
    { ...arm64, url: undefined, fallbackUrl: undefined },
    { ...arm32, filename: 'renamed.apk' },
  ] } })[0].downloads, [])
})

test('reuses fresh cache, displays stale cache during refresh, and keeps it after failure', async () => {
  const storage = memoryStorage()
  let time = 1_000_000
  const now = () => time
  const expected = await loadVersions({ storage, now, request: async () => Response.json(manifest) })
  const fresh = await loadVersions({
    storage, now, request: async () => assert.fail('fresh cache should prevent a request'),
  })
  assert.deepEqual(fresh, expected)

  time += 5 * 60_000
  let showedCache = false
  const fallback = await loadVersions({
    storage,
    now,
    onCached: versions => {
      assert.deepEqual(versions, expected.releases)
      showedCache = true
    },
    request: async () => {
      assert.ok(showedCache)
      return Response.json({ schemaVersion: 42 })
    },
  })
  assert.deepEqual(fallback, { ...expected, status: 'cached' })
  assert.deepEqual(await loadVersions({ storage, now, request: offline }), fallback)

  time += 7 * 24 * 60 * 60_000
  assert.deepEqual(await loadVersions({ storage, now, request: offline }), { status: 'unavailable', releases: [] })
})

test('refresh replaces the cache, including an empty manifest after releases are withdrawn', async () => {
  const storage = memoryStorage()
  let time = 1_000_000
  const now = () => time
  await loadVersions({ storage, now, request: async () => Response.json(manifest) })
  time += 5 * 60_000
  const updated = await loadVersions({
    storage, now, request: async () => Response.json({ ...manifest, release: null, prerelease: null }),
  })
  assert.deepEqual(updated, { status: 'ready', releases: [] })
  assert.deepEqual(await loadVersions({ storage, now, request: offline }), updated)
})

test('falls back to Releases without cache on bad HTTP or JSON, oversized bodies and network errors', async () => {
  for (const request of [
    offline,
    async () => Response.json(manifest, { status: 503 }),
    async () => new Response('<!doctype html>'),
    async () => new Response('{', { headers: { 'Content-Type': 'application/json' } }),
    async () => Response.json({ ...manifest, padding: 'a'.repeat(maxManifestBytes) }),
  ]) {
    assert.deepEqual(await loadVersions({ request }), { status: 'unavailable', releases: [] })
  }
})

test('aborts a slow request and works with invalid or blocked storage', async () => {
  const storage = {
    getItem: () => 'garbage',
    setItem: () => { throw new Error('disabled storage') },
  }
  assert.equal((await loadVersions({ storage, request: async () => Response.json(manifest) })).status, 'ready')
  const timedOut = await loadVersions({
    storage,
    timeoutMs: 10,
    request: async (_url, options) => new Promise<Response>((_resolve, reject) => {
      options?.signal?.addEventListener('abort', () => reject(options.signal?.reason), { once: true })
    }),
  })
  assert.deepEqual(timedOut, { status: 'unavailable', releases: [] })
})
