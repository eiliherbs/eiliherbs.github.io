import type { HerbId } from '@/data/catalog'

export function HerbArtwork({ id }: { id: HerbId }) {
  return (
    <div className="relative aspect-[4/5] overflow-hidden bg-olive-deep">
      <svg viewBox="0 0 200 260" className="h-full w-full" aria-hidden="true">
        <rect width="200" height="260" fill="#243528" />
        <circle cx="150" cy="46" r="36" fill="#D4A359" opacity="0.18" />
        {id === 'mountain-tea' ? <MountainTea /> : null}
        {id === 'oregano' ? <Oregano /> : null}
        {id === 'thyme' ? <Thyme /> : null}
        {id === 'chamomile' ? <Chamomile /> : null}
      </svg>
    </div>
  )
}

function MountainTea() {
  return (
    <g fill="none" stroke="#F9F8F4" strokeWidth="1.4">
      <path d="M100 230 C100 160 70 140 70 90" />
      <path d="M100 230 C100 170 130 150 132 100" />
      <path d="M78 150c12-16 22-16 30 0" />
      <path d="M112 138c14-18 26-16 32 2" />
      <path d="M74 112c10-14 20-12 24 2" stroke="#D4A359" />
    </g>
  )
}

function Oregano() {
  return (
    <g fill="none" stroke="#F9F8F4" strokeWidth="1.4">
      <path d="M100 232 V70" />
      <ellipse cx="78" cy="170" rx="18" ry="10" transform="rotate(-30 78 170)" />
      <ellipse cx="124" cy="156" rx="18" ry="10" transform="rotate(28 124 156)" />
      <ellipse cx="76" cy="124" rx="16" ry="9" transform="rotate(-36 76 124)" stroke="#D4A359" />
      <ellipse cx="126" cy="112" rx="16" ry="9" transform="rotate(32 126 112)" />
      <ellipse cx="96" cy="86" rx="14" ry="8" transform="rotate(-20 96 86)" />
    </g>
  )
}

function Thyme() {
  return (
    <g fill="none" stroke="#F9F8F4" strokeWidth="1.3">
      <path d="M70 232 C78 160 86 120 100 72" />
      <path d="M130 232 C120 160 112 120 104 78" />
      {Array.from({ length: 8 }, (_, index) => (
        <ellipse key={index} cx={86 + (index % 2) * 22} cy={100 + index * 14} rx="7" ry="3.5" stroke={index === 3 ? '#D4A359' : '#F9F8F4'} />
      ))}
    </g>
  )
}

function Chamomile() {
  return (
    <g fill="none" stroke="#F9F8F4" strokeWidth="1.4">
      <path d="M100 236 V128" />
      <circle cx="100" cy="108" r="10" fill="#D4A359" stroke="none" />
      {Array.from({ length: 12 }, (_, index) => {
        const angle = (index / 12) * Math.PI * 2
        const x = 100 + Math.cos(angle) * 28
        const y = 108 + Math.sin(angle) * 28
        return <ellipse key={index} cx={x} cy={y} rx="8" ry="3.2" transform={`rotate(${(angle * 180) / Math.PI} ${x} ${y})`} />
      })}
    </g>
  )
}
