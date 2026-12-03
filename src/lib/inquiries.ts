import { isHerbId, type HerbId } from '@/data/catalog'
import { supabase } from '@/lib/supabase'

export type InquiryInput = {
  companyName: string
  vatId: string
  country: string
  email: string
  herbs: HerbId[]
  volumeKg: number | null
  requestSamples: boolean
  notes: string
  honeypot: string
}

export type AccountRequestInput = {
  companyName: string
  contactName: string
  email: string
  vatId: string
  country: string
  notes: string
  honeypot: string
}

function readList(raw: string | null): unknown[] {
  if (!raw) return []
  try {
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function storeLocal(key: string, value: unknown): void {
  const existing = readList(localStorage.getItem(key))
  existing.push(value)
  localStorage.setItem(key, JSON.stringify(existing))
}

export async function saveInquiry(input: InquiryInput): Promise<'remote' | 'local'> {
  if (input.honeypot.trim() !== '') return 'remote'
  const row = {
    company_name: input.companyName.trim(),
    vat_id: input.vatId.trim(),
    country: input.country.trim(),
    email: input.email.trim(),
    herbs: input.herbs,
    volume_kg: input.volumeKg,
    request_samples: input.requestSamples,
    notes: input.notes.trim(),
  }
  if (!supabase) {
    storeLocal('eili-local-inquiries', { ...row, savedAt: new Date().toISOString() })
    return 'local'
  }
  const { error } = await supabase.from('inquiries').insert(row)
  if (error) throw new Error(error.message)
  return 'remote'
}

export async function saveAccountRequest(input: AccountRequestInput): Promise<'remote' | 'local'> {
  if (input.honeypot.trim() !== '') return 'remote'
  const row = {
    company_name: input.companyName.trim(),
    contact_name: input.contactName.trim(),
    email: input.email.trim(),
    vat_id: input.vatId.trim(),
    country: input.country.trim(),
    notes: input.notes.trim(),
  }
  if (!supabase) {
    storeLocal('eili-local-account-requests', { ...row, savedAt: new Date().toISOString() })
    return 'local'
  }
  const { error } = await supabase.from('account_requests').insert(row)
  if (error) throw new Error(error.message)
  return 'remote'
}

export function parseHerbSelection(values: string[]): HerbId[] {
  return values.filter(isHerbId)
}
