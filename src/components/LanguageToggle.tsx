import { useTranslation } from 'react-i18next'
import { languageStorageKey, languages, type Language } from '@/i18n'

export function LanguageToggle({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  const { i18n, t } = useTranslation()
  const current = i18n.resolvedLanguage ?? i18n.language
  const idle = tone === 'light' ? 'text-alabaster/70' : 'text-charcoal/50'
  const active = tone === 'light' ? 'text-gold' : 'text-olive'

  function choose(code: Language) {
    void i18n.changeLanguage(code)
    try {
      localStorage.setItem(languageStorageKey, code)
    } catch {
      /* Storage can be blocked. The choice still applies for this view. */
    }
  }

  return (
    <div role="group" aria-label={t('lang.label')} className="flex items-center gap-2 text-xs font-semibold tracking-[0.14em]">
      {languages.map((code, index) => (
        <span key={code} className="flex items-center gap-2">
          {index > 0 ? <span aria-hidden="true" className={idle}>|</span> : null}
          <button
            type="button"
            aria-pressed={current.startsWith(code)}
            className={`cursor-pointer ${current.startsWith(code) ? active : idle}`}
            onClick={() => choose(code)}
          >
            {t(`lang.${code}`)}
          </button>
        </span>
      ))}
    </div>
  )
}
