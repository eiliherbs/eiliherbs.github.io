import {
  herbById,
  isHerbForm,
  isHerbId,
  type HerbForm,
  type HerbId,
  type HerbRecord,
} from '@/data/catalog'
import { shippingTierForWeight, type ShippingTierId } from '@/data/site'
import { supabase } from '@/lib/supabase'

export type OrderLineInput = {
  productId: HerbId
  form: HerbForm
  quantityKg: number
}

export type ProformaLine = {
  productId: HerbId
  form: HerbForm
  quantityKg: number
  unitPriceEur: number
  lineTotalEur: number
}

export type ProformaOrder = {
  reference: string
  createdAt: string
  merchantName: string
  merchantEmail: string
  notes: string
  lines: ProformaLine[]
  totalWeightKg: number
  subtotalEur: number
  shippingTierId: ShippingTierId
  source: 'demo' | 'supabase'
  pricesArePlaceholder: boolean
}

export type Merchant = {
  id: string
  email: string
  companyName: string
  source: 'demo' | 'supabase'
}

export const demoMerchant: Merchant = {
  id: 'demo-merchant',
  email: 'buyer@demo.eiliherbs.local',
  companyName: 'Demo Merchant',
  source: 'demo',
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function numberFrom(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

export function mergeRemoteCatalog(value: unknown): HerbRecord[] | null {
  if (!Array.isArray(value)) return null
  const merged: HerbRecord[] = []
  for (const row of value) {
    if (!isRecord(row) || typeof row.id !== 'string') continue
    const base = herbById(row.id)
    if (!base) continue
    const price = numberFrom(row.price_per_kg)
    const moq = numberFrom(row.moq_kg)
    const increment = numberFrom(row.increment_kg)
    if (price === null || moq === null || increment === null || increment <= 0) continue
    const forms = Array.isArray(row.forms) ? row.forms.filter((form): form is HerbForm => typeof form === 'string' && isHerbForm(form)) : []
    const packaging = Array.isArray(row.packaging_kg)
      ? row.packaging_kg.map(numberFrom).filter((kg): kg is number => kg !== null)
      : []
    const stock = typeof row.stock_status === 'string' && (row.stock_status === 'available' || row.stock_status === 'limited' || row.stock_status === 'seasonal')
      ? row.stock_status
      : base.stockStatus
    merged.push({
      ...base,
      forms: forms.length > 0 ? forms : base.forms,
      packagingKg: packaging.length > 0 ? packaging : base.packagingKg,
      pricePerKgEur: price,
      moqKg: moq,
      incrementKg: increment,
      stockStatus: stock,
      figuresArePlaceholder: row.figures_are_placeholder === true,
    })
  }
  return merged.length > 0 ? merged : null
}

export async function loadRemoteCatalog(): Promise<HerbRecord[] | null> {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('products')
    .select('id, price_per_kg, moq_kg, increment_kg, forms, packaging_kg, stock_status, figures_are_placeholder')
    .eq('active', true)
  if (error) return null
  return mergeRemoteCatalog(data)
}

function localReference(): string {
  const bytes = new Uint32Array(1)
  crypto.getRandomValues(bytes)
  const suffix = String((bytes[0] ?? 0) % 900000 + 100000)
  return `EH-DEMO-${suffix}`
}

function buildLocalOrder(merchant: Merchant, lines: OrderLineInput[], notes: string, catalog: readonly HerbRecord[]): ProformaOrder {
  const priced: ProformaLine[] = lines.map((line) => {
    const herb = catalog.find((item) => item.id === line.productId)
    const unit = herb?.pricePerKgEur ?? 0
    return {
      ...line,
      unitPriceEur: unit,
      lineTotalEur: unit * line.quantityKg,
    }
  })
  const totalWeightKg = priced.reduce((sum, line) => sum + line.quantityKg, 0)
  const subtotalEur = priced.reduce((sum, line) => sum + line.lineTotalEur, 0)
  return {
    reference: localReference(),
    createdAt: new Date().toISOString(),
    merchantName: merchant.companyName,
    merchantEmail: merchant.email,
    notes,
    lines: priced,
    totalWeightKg,
    subtotalEur,
    shippingTierId: shippingTierForWeight(totalWeightKg),
    source: 'demo',
    pricesArePlaceholder: catalog.some((herb) => herb.figuresArePlaceholder),
  }
}

function parseProforma(value: unknown, merchant: Merchant, notes: string): ProformaOrder | null {
  if (!isRecord(value) || typeof value.reference !== 'string' || !Array.isArray(value.lines)) return null
  const createdAt = typeof value.created_at === 'string' ? value.created_at : new Date().toISOString()
  const lines: ProformaLine[] = []
  for (const line of value.lines) {
    if (!isRecord(line) || typeof line.product_id !== 'string' || !isHerbId(line.product_id)) return null
    if (typeof line.form !== 'string' || !isHerbForm(line.form)) return null
    const quantityKg = numberFrom(line.quantity_kg)
    const unitPriceEur = numberFrom(line.unit_price_eur)
    const lineTotalEur = numberFrom(line.line_total_eur)
    if (quantityKg === null || unitPriceEur === null || lineTotalEur === null) return null
    lines.push({
      productId: line.product_id,
      form: line.form,
      quantityKg,
      unitPriceEur,
      lineTotalEur,
    })
  }
  const totalWeightKg = numberFrom(value.total_weight_kg) ?? lines.reduce((sum, line) => sum + line.quantityKg, 0)
  const subtotalEur = numberFrom(value.subtotal_eur) ?? lines.reduce((sum, line) => sum + line.lineTotalEur, 0)
  return {
    reference: value.reference,
    createdAt,
    merchantName: merchant.companyName,
    merchantEmail: merchant.email,
    notes,
    lines,
    totalWeightKg,
    subtotalEur,
    shippingTierId: shippingTierForWeight(totalWeightKg),
    source: 'supabase',
    pricesArePlaceholder: value.prices_are_placeholder === true,
  }
}

export async function submitWholesaleOrder(
  merchant: Merchant,
  lines: OrderLineInput[],
  notes: string,
  catalog: readonly HerbRecord[],
): Promise<ProformaOrder> {
  if (merchant.source === 'demo' || !supabase) {
    return buildLocalOrder(merchant, lines, notes, catalog)
  }

  const { data, error } = await supabase.rpc('submit_wholesale_order', {
    p_items: lines.map((line) => ({
      product_id: line.productId,
      form: line.form,
      quantity_kg: line.quantityKg,
    })),
    p_delivery_notes: notes,
  })
  if (error) throw new Error(error.message)
  const parsed = parseProforma(data, merchant, notes)
  if (!parsed) throw new Error('bad response')
  return parsed
}

export function orderErrorKey(message: string): string {
  const text = message.toLowerCase()
  if (text.includes('not approved') || text.includes('not authenticated')) return 'auth.notApproved'
  if (text.includes('quantity') || text.includes('step')) return 'portal.rejectedQty'
  return 'portal.error'
}
