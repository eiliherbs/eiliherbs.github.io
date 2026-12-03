import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import de from '@/content/de.json'
import el from '@/content/el.json'
import en from '@/content/en.json'

export const languages = ['en', 'el', 'de'] as const
export type Language = (typeof languages)[number]

export const defaultLanguage: Language = 'el'
export const languageStorageKey = 'eili-language'

function isLanguage(value: string | null): value is Language {
  return value === 'en' || value === 'el' || value === 'de'
}

function readLanguage(): Language {
  try {
    const stored = localStorage.getItem(languageStorageKey)
    if (isLanguage(stored)) return stored
  } catch {
    /* Private mode can block storage. Greek remains the default. */
  }
  return defaultLanguage
}

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    el: { translation: el },
    de: { translation: de },
  },
  lng: readLanguage(),
  fallbackLng: defaultLanguage,
  interpolation: { escapeValue: false },
})

export { i18n }
