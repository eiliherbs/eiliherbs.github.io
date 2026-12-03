import type { HerbId } from '@/data/catalog'

const photoForHerb: Record<HerbId, string> = {
  'mountain-tea': '/images/mountain-tea.jpg',
  oregano: '/images/oregano.jpg',
  thyme: '/images/thyme.jpg',
  chamomile: '/images/chamomile.jpg',
}

export function HerbArtwork({ id, alt }: { id: HerbId; alt: string }) {
  return (
    <div className="relative aspect-[4/5] overflow-hidden bg-olive-deep">
      <img src={photoForHerb[id]} alt={alt} className="h-full w-full object-cover" />
    </div>
  )
}
