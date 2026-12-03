import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { HomeLink } from '@/components/HomeLink'
import { LanguageToggle } from '@/components/LanguageToggle'
import { primaryClass } from '@/components/ui'
import { useAuth } from '@/lib/useAuth'

const links = [
  ['/#heritage', 'nav.heritage'],
  ['/#herbs', 'nav.herbs'],
  ['/#estates', 'nav.estates'],
  ['/#contact', 'nav.contact'],
] as const

export function SiteHeader() {
  const { t } = useTranslation()
  const { merchant, openLogin, signOut } = useAuth()
  const [menuPath, setMenuPath] = useState<string | null>(null)
  const location = useLocation()
  const pathKey = `${location.pathname}${location.hash}`
  const open = menuPath === pathKey

  return (
    <header className="no-print sticky top-0 z-40 border-b border-line/80 bg-alabaster/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <HomeLink className="inline-flex shrink-0 items-center rounded-md bg-olive-deep px-3 py-1.5">
          <img src="/images/logo.png" alt="" className="h-11 w-auto" />
        </HomeLink>
        <nav className="hidden items-center gap-6 text-sm text-charcoal/80 lg:flex" aria-label={t('nav.menu')}>
          {links.map(([href, key]) => (
            <a key={href} href={href} className="hover:text-olive">
              {t(key)}
            </a>
          ))}
        </nav>
        <div className="hidden items-center gap-4 lg:flex">
          <LanguageToggle />
          {merchant ? (
            <>
              <Link to="/b2b-portal" className={primaryClass}>
                {t('nav.portalOpen')}
              </Link>
              <button type="button" className="text-sm font-semibold text-olive" onClick={() => void signOut()}>
                {t('auth.signOut')}
              </button>
            </>
          ) : (
            <button type="button" className={primaryClass} onClick={() => openLogin('/b2b-portal')}>
              {t('nav.portal')}
            </button>
          )}
        </div>
        <button
          type="button"
          className="text-sm font-semibold text-olive lg:hidden"
          aria-expanded={open}
          onClick={() => setMenuPath((value) => (value === pathKey ? null : pathKey))}
        >
          {open ? t('nav.close') : t('nav.menu')}
        </button>
      </div>
      {open ? (
        <div className="grid gap-4 border-t border-line px-5 py-4 lg:hidden">
          {links.map(([href, key]) => (
            <a key={href} href={href} className="text-sm" onClick={() => setMenuPath(null)}>
              {t(key)}
            </a>
          ))}
          <LanguageToggle />
          {merchant ? (
            <Link to="/b2b-portal" onClick={() => setMenuPath(null)}>
              {t('nav.portalOpen')}
            </Link>
          ) : (
            <button
              type="button"
              className="text-left text-sm font-semibold"
              onClick={() => {
                setMenuPath(null)
                openLogin('/b2b-portal')
              }}
            >
              {t('nav.portal')}
            </button>
          )}
        </div>
      ) : null}
    </header>
  )
}
