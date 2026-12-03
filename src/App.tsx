import { useEffect } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AccountRequestDialog } from '@/components/AccountRequestDialog'
import { LoginDialog } from '@/components/LoginDialog'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import { AuthProvider } from '@/lib/auth'
import { LandingPage } from '@/pages/LandingPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { PortalPage } from '@/pages/PortalPage'

export function App() {
  const { t, i18n } = useTranslation()

  useEffect(() => {
    document.documentElement.lang = i18n.resolvedLanguage ?? i18n.language
    document.title = t('meta.title')
    const description = document.querySelector('meta[name="description"]')
    description?.setAttribute('content', t('meta.description'))
  }, [i18n.language, i18n.resolvedLanguage, t])

  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="flex min-h-screen flex-col">
          <a className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:px-3 focus:py-2" href="#main">
            {t('nav.home')}
          </a>
          <SiteHeader />
          <div id="main" className="flex-1">
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/b2b-portal" element={<PortalPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </div>
          <SiteFooter />
          <LoginDialog />
          <AccountRequestDialog />
        </div>
      </AuthProvider>
    </BrowserRouter>
  )
}
