import { releasesPage } from '../site.ts'

export const downloadOrigin = 'https://download.neuq.one'
export const manifestSource = 'https://neuq-one-assets.pages.dev/assets/app/latest.json'
export const maxManifestBytes = 16 * 1024

export const architectures = {
  'arm64-v8a': '大多数 Android 手机',
  'armeabi-v7a': '32 位 ARM 设备',
  x86_64: 'x86-64 设备或模拟器',
} as const

type Architecture = keyof typeof architectures
export type Channel = 'stable' | 'beta'
export const channelLabels: Record<Channel, string> = { stable: '正式版', beta: '公测版' }

export interface Apk {
  abi: Architecture
  url?: string
  fallbackUrl?: string
  size?: number
  sha256?: string
}

export interface Release {
  channel: Channel
  tag: string
  pageUrl: string
  date?: string
  changelog: string[]
  downloads: Apk[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function parseDate(value: unknown) {
  if (typeof value === 'string' &&
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/u.test(value) &&
      Number.isFinite(Date.parse(value))) {
    return value
  }
}

function parseDownloads(value: unknown, tag: string): Apk[] {
  if (!Array.isArray(value)) return []
  const entries = value.filter(isRecord)
  const downloads: Apk[] = []

  for (const abi of Object.keys(architectures) as Architecture[]) {
    const matches = entries.filter(entry => entry.abi === abi)
    if (matches.length !== 1) continue

    const entry = matches[0]
    const filename = `neuq-one-${tag}-${abi}.apk`
    if (entry.filename !== filename) continue

    // Match the publisher's contract, and only return URLs present in the manifest.
    const url = entry.url === `${downloadOrigin}/releases/${tag}/${filename}` ? entry.url : undefined
    const fallbackUrl = entry.fallbackUrl === `${releasesPage}/download/${tag}/${filename}`
      ? entry.fallbackUrl : undefined
    if (!url && !fallbackUrl) continue

    const size = typeof entry.size === 'number' && Number.isSafeInteger(entry.size) &&
      entry.size >= 1 && entry.size < 2 * 1024 ** 3 ? entry.size : undefined
    const sha256 = typeof entry.sha256 === 'string' && entry.sha256.length === 64 &&
      /^[a-f0-9]+$/u.test(entry.sha256) ? entry.sha256 : undefined
    downloads.push({ abi, url, fallbackUrl, size, sha256 })
  }

  return downloads
}

function parseRelease(value: unknown, channel: Channel): Release | null {
  if (value === null || value === undefined) return null
  if (!isRecord(value) || typeof value.version !== 'string' || value.version.length > 128 ||
      value.version.match(/^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/u)?.[0] !== value.version ||
      (value.prerelease !== undefined && value.prerelease !== (channel === 'beta'))) {
    throw new Error('版本清单的发布渠道无效')
  }

  const tag = 'v' + value.version
  if (value.url !== `${releasesPage}/tag/${tag}`) throw new Error('版本清单的发布页无效')

  const changelog = Array.isArray(value.changelog)
    ? value.changelog.filter((item): item is string => typeof item === 'string' && item.trim() !== '')
      .slice(0, 5).map(item => [...item.trim()].slice(0, 160).join(''))
    : []

  return {
    channel,
    tag,
    pageUrl: value.url,
    date: parseDate(value.updatedAt) ?? parseDate(value.publishedAt),
    changelog,
    downloads: parseDownloads(value.downloads, tag),
  }
}

export function parseManifest(value: unknown): Release[] {
  if (!isRecord(value) || value.schemaVersion !== 1 ||
      (!Object.hasOwn(value, 'release') && !Object.hasOwn(value, 'prerelease'))) {
    throw new Error('版本清单格式无效')
  }

  return [parseRelease(value.release, 'stable'), parseRelease(value.prerelease, 'beta')]
    .filter(release => release !== null)
}
