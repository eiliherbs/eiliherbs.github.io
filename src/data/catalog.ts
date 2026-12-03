export const herbIds = ['mountain-tea', 'oregano', 'sage', 'linden', 'pennyroyal', 'chamomile', 'thyme'] as const
export type HerbId = (typeof herbIds)[number]

export const herbForms = ['whole', 'rubbed', 'flower-heads'] as const
export type HerbForm = (typeof herbForms)[number]

export const stockStatuses = ['available', 'limited', 'seasonal'] as const
export type StockStatus = (typeof stockStatuses)[number]

export type HerbRecord = {
  id: HerbId
  latinName: string
  greekName: string
  forms: readonly HerbForm[]
  packagingKg: readonly number[]
  pricePerKgEur: number
  moqKg: number
  incrementKg: number
  stockStatus: StockStatus
  /** True until the company replaces the figure with a published price list. */
  figuresArePlaceholder: boolean
}

/**
 * Prices, moisture, and minimums are placeholders. They are not a public offer.
 * Greek oregano is listed as Origanum vulgare subsp. hirtum, the taxon grown
 * for the culinary herb, rather than the broader Origanum vulgare.
 * Sage uses Salvia fruticosa, the usual Greek φασκόμηλο. Linden stays at
 * genus level because the box does not name a Tilia species. Pennyroyal is
 * Mentha pulegium, the plant named φλισκούνι on the pack.
 */
export const herbs: readonly HerbRecord[] = [
  {
    id: 'mountain-tea',
    latinName: 'Sideritis scardica',
    greekName: 'Τσάι του βουνού',
    forms: ['whole', 'rubbed'],
    packagingKg: [10, 25],
    pricePerKgEur: 18,
    moqKg: 10,
    incrementKg: 5,
    stockStatus: 'seasonal',
    figuresArePlaceholder: true,
  },
  {
    id: 'oregano',
    latinName: 'Origanum vulgare subsp. hirtum',
    greekName: 'Ρίγανη',
    forms: ['rubbed', 'whole'],
    packagingKg: [10, 25],
    pricePerKgEur: 9,
    moqKg: 25,
    incrementKg: 5,
    stockStatus: 'available',
    figuresArePlaceholder: true,
  },
  {
    id: 'sage',
    latinName: 'Salvia fruticosa',
    greekName: 'Φασκόμηλο',
    forms: ['whole', 'rubbed'],
    packagingKg: [10, 25],
    pricePerKgEur: 12,
    moqKg: 10,
    incrementKg: 5,
    stockStatus: 'seasonal',
    figuresArePlaceholder: true,
  },
  {
    id: 'linden',
    latinName: 'Tilia spp.',
    greekName: 'Φλαμούρι',
    forms: ['flower-heads'],
    packagingKg: [10, 25],
    pricePerKgEur: 12,
    moqKg: 10,
    incrementKg: 5,
    stockStatus: 'seasonal',
    figuresArePlaceholder: true,
  },
  {
    id: 'pennyroyal',
    latinName: 'Mentha pulegium',
    greekName: 'Φλισκούνι',
    forms: ['rubbed', 'whole'],
    packagingKg: [10, 25],
    pricePerKgEur: 12,
    moqKg: 10,
    incrementKg: 5,
    stockStatus: 'seasonal',
    figuresArePlaceholder: true,
  },
  {
    id: 'chamomile',
    latinName: 'Matricaria chamomilla',
    greekName: 'Χαμομήλι',
    forms: ['flower-heads'],
    packagingKg: [10, 25],
    pricePerKgEur: 22,
    moqKg: 10,
    incrementKg: 5,
    stockStatus: 'seasonal',
    figuresArePlaceholder: true,
  },
  {
    id: 'thyme',
    latinName: 'Thymus vulgaris',
    greekName: 'Θυμάρι',
    forms: ['rubbed', 'whole'],
    packagingKg: [10, 25],
    pricePerKgEur: 12,
    moqKg: 10,
    incrementKg: 5,
    stockStatus: 'available',
    figuresArePlaceholder: true,
  },
]

export function isHerbId(value: string): value is HerbId {
  return herbIds.some((id) => id === value)
}

export function isHerbForm(value: string): value is HerbForm {
  return herbForms.some((form) => form === value)
}

export function isStockStatus(value: string): value is StockStatus {
  return stockStatuses.some((status) => status === value)
}

export function herbById(id: string): HerbRecord | undefined {
  return herbs.find((herb) => herb.id === id)
}

export type QuantityIssue = 'belowMoq' | 'badStep'

export function quantityIssue(herb: HerbRecord, quantityKg: number): QuantityIssue | null {
  if (!Number.isInteger(quantityKg) || quantityKg % herb.incrementKg !== 0) return 'badStep'
  if (quantityKg < herb.moqKg) return 'belowMoq'
  return null
}
