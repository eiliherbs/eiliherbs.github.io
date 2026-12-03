import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { primaryClass } from '@/components/ui'

export function NotFoundPage() {
  const { t } = useTranslation()
  return (
    <main className="mx-auto max-w-3xl px-5 py-24">
      <h1 className="font-serif text-5xl text-olive">{t('notFound.title')}</h1>
      <Link className={`${primaryClass} mt-8`} to="/">
        {t('notFound.home')}
      </Link>
    </main>
  )
}
