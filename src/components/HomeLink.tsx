import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export function HomeLink({ className, children }: { className?: string; children: ReactNode }) {
  const { t } = useTranslation()
  const location = useLocation()

  return (
    <Link
      to="/"
      aria-label={t('nav.home')}
      className={`cursor-pointer ${className ?? ''}`}
      onClick={() => {
        if (location.pathname === '/') window.scrollTo({ top: 0, behavior: 'smooth' })
      }}
    >
      {children}
    </Link>
  )
}
