import { Link } from 'react-router-dom'
import { Trans, useTranslation } from 'react-i18next'
import { HomeLink } from '@/components/HomeLink'

const legalLinks = [
  ['/legal-notice', 'footer.notice'],
  ['/privacy', 'footer.privacy'],
  ['/terms', 'footer.terms'],
  ['/cookies', 'footer.cookies'],
] as const

export function SiteFooter() {
  const { t } = useTranslation()
  const year = new Date().getFullYear()

  return (
    <footer className="no-print border-t border-line bg-olive text-alabaster">
      <div className="mx-auto max-w-6xl px-5 py-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <HomeLink className="inline-flex w-fit">
            <img src="/images/logo.png" alt="" className="h-12 w-auto" />
          </HomeLink>
          <div className="grid max-w-xl gap-1 text-sm text-alabaster/80">
            <p>{t('footer.rights')}</p>
            <p>{t('footer.note')}</p>
          </div>
        </div>
        <nav className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm" aria-label={t('footer.legalNav')}>
          {legalLinks.map(([to, key]) => (
            <Link key={to} className="underline decoration-alabaster/40 underline-offset-4 hover:decoration-alabaster" to={to}>
              {t(key)}
            </Link>
          ))}
        </nav>
        <p className="mt-8 border-t border-alabaster/20 pt-4 text-sm text-alabaster/80">
          <Trans
            i18nKey="footer.copyright"
            values={{ year }}
            components={{
              credit: (
                <a
                  className="underline decoration-alabaster/40 underline-offset-4 hover:decoration-alabaster"
                  href="https://www.theofanismarkou.com"
                  target="_blank"
                  rel="noreferrer"
                />
              ),
            }}
          />
        </p>
      </div>
    </footer>
  )
}