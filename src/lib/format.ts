const localeForLanguage: Record<string, string> = {
  en: 'en-GB',
  el: 'el-GR',
  de: 'de-DE',
}

function locale(language: string): string {
  return localeForLanguage[language] ?? 'en-GB'
}

export function formatEur(value: number, language: string): string {
  return new Intl.NumberFormat(locale(language), {
    style: 'currency',
    currency: 'EUR',
  }).format(value)
}

export function formatKg(value: number, language: string): string {
  const amount = new Intl.NumberFormat(locale(language), {
    maximumFractionDigits: 0,
  }).format(value)
  return `${amount} kg`
}

export function formatDate(value: string, language: string): string {
  const date = new Date(value)
  return new Intl.DateTimeFormat(locale(language), {
    dateStyle: 'long',
  }).format(date)
}
