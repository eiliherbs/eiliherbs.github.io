type SiteConfig = {
  brand: string
  address: readonly string[]
  mapQuery: string
  phone: string
  email: string
  contactIsPlaceholder: boolean
  /** Full embed URL, or a YouTube / Vimeo / Cloudflare Stream link. */
  videoEmbedUrl: string
  /** Optional small muted loop in /public. Leave empty to keep video out of git. */
  videoLoopSrc: string
}

/** Public contact fields stay empty until the company confirms them. */
export const site: SiteConfig = {
  brand: 'Eili Herbs',
  address: ['Choumniko', 'Serres', 'Northern Greece'],
  mapQuery: 'Choumniko, Serres, Greece',
  phone: '',
  email: '',
  contactIsPlaceholder: true,
  videoEmbedUrl: '',
  videoLoopSrc: '',
}

export const shippingTiers = [
  { id: 'up-to-300', maxKg: 300 },
  { id: 'up-to-1000', maxKg: 1000 },
  { id: 'over-1000', maxKg: null },
] as const

export type ShippingTierId = (typeof shippingTiers)[number]['id']

export function shippingTierForWeight(weightKg: number): ShippingTierId {
  if (weightKg <= 300) return 'up-to-300'
  if (weightKg <= 1000) return 'up-to-1000'
  return 'over-1000'
}

export function mapUrl(): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.mapQuery)}`
}

/** Accepts a ready embed URL or a common watch URL. Returns null when the value is empty. */
export function toEmbedUrl(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  let parsed: URL
  try {
    parsed = new URL(trimmed)
  } catch {
    return null
  }
  if (parsed.protocol !== 'https:') return null

  const host = parsed.hostname.replace(/^www\./, '')
  if (host === 'youtu.be') {
    const id = parsed.pathname.split('/').filter(Boolean)[0]
    return id ? `https://www.youtube-nocookie.com/embed/${id}` : null
  }
  if (host === 'youtube.com') {
    if (parsed.pathname.startsWith('/embed/')) return trimmed
    const id = parsed.searchParams.get('v')
    return id ? `https://www.youtube-nocookie.com/embed/${id}` : null
  }
  if (host === 'vimeo.com') {
    const id = parsed.pathname.split('/').filter(Boolean).pop()
    return id ? `https://player.vimeo.com/video/${id}` : null
  }
  if (host === 'player.vimeo.com' || host.endsWith('cloudflarestream.com')) return trimmed
  return null
}
