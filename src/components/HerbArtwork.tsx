import type { HerbId } from '@/data/catalog'

const photoForHerb: Partial<Record<HerbId, string>> = {
  'mountain-tea': '/images/mountain-tea.jpg',
  oregano: '/images/oregano.jpg',
  sage: '/images/sage.jpg',
  linden: '/images/linden.jpg',
  pennyroyal: '/images/pennyroyal.jpg',
  chamomile: '/images/chamomile.jpg',
}

export function HerbArtwork({ id, alt }: { id: HerbId; alt: string }) {
  const src = photoForHerb[id]
  if (!src) {
    return (
      <div className="flex aspect-[4/5] items-end bg-olive-deep p-5">
        <p className="font-serif text-3xl text-alabaster">{alt}</p>
      </div>
    )
  }
  return (
    <div className="relative aspect-[4/5] overflow-hidden bg-white">
      <img src={src} alt={alt} className="h-full w-full object-contain" />
    </div>
  )
}
