import { useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AccountRequestDialog } from '@/components/AccountRequestDialog'
import { LoginDialog } from '@/components/LoginDialog'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import { AuthProvider } from '@/lib/auth'
import { LandingPage } from '@/pages/LandingPage'
import { LegalPage } from '@/pages/LegalPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { PortalPage } from '@/pages/PortalPage'

const pageTitleKey: Record<string, string> = {
  '/legal-notice': 'legal.notice.title',
  '/privacy': 'legal.privacy.title',
  '/terms': 'legal.terms.title',
  '/cookies': 'legal.cookies.title',
}

function Shell() {
  const { t, i18n } = useTranslation()
  const location = useLocation()
  const pageTitle = pageTitleKey[location.pathname]

  useEffect(() => {
    document.documentElement.lang = i18n.resolvedLanguage ?? i18n.language
    document.title = pageTitle ? `${t(pageTitle)} · Eili Herbs` : t('meta.title')
    const description = document.querySelector('meta[name="description"]')
    description?.setAttribute('content', t('meta.description'))
  }, [i18n.language, i18n.resolvedLanguage, pageTitle, t])

  useEffect(() => {
    if (location.hash !== '') return
    window.scrollTo(0, 0)
  }, [location.pathname, location.hash])

  return (
    <div className="flex min-h-screen flex-col">
      <a className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:px-3 focus:py-2" href="#main">
        {t('nav.home')}
      </a>
      <SiteHeader />
      <div id="main" className="flex-1">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/b2b-portal" element={<PortalPage />} />
          <Route path="/legal-notice" element={<LegalPage page="notice" />} />
          <Route path="/privacy" element={<LegalPage page="privacy" />} />
          <Route path="/terms" element={<LegalPage page="terms" />} />
          <Route path="/cookies" element={<LegalPage page="cookies" />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
      <SiteFooter />
      <LoginDialog />
      <AccountRequestDialog />
    </div>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Shell />
      </AuthProvider>
    </BrowserRouter>
  )
}
