type SiteConfig = {
  brand: string
  address: readonly string[]
  /** Village centre, used by the embedded map. */
  mapCenter: readonly [latitude: number, longitude: number]
  phone: string
  email: string
  contactIsPlaceholder: boolean
  /** Full embed URL, or a YouTube / Vimeo / Cloudflare Stream link. */
  videoEmbedUrl: string
  /** Optional small muted loop in /public. Leave empty to keep video out of git. */
  videoLoopSrc: string
}

/** The phone stays empty until the company confirms it. */
export const site: SiteConfig = {
  brand: 'Eili Herbs',
  address: ['Choumniko', '620 49', 'Serres'],
  mapCenter: [40.87944, 23.58361],
  phone: '',
  email: 'info@eiliherbs.com',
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

/** OpenStreetMap frame for the village. No API key, and it is not a Google embed. */
export function mapEmbedUrl(): string {
  const [latitude, longitude] = site.mapCenter
  // About half a kilometre across. A wider box drops back to the plain around Nigrita.
  const pad = 0.0025
  const bbox = [longitude - pad, latitude - pad, longitude + pad, latitude + pad].join(',')
  const marker = `${latitude},${longitude}`
  return `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${encodeURIComponent(marker)}`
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
