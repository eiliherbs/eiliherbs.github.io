import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { site } from '@/data/site'

export type LegalPageId = 'notice' | 'privacy' | 'terms' | 'cookies'

type LegalSection = {
  heading: string
  paragraphs: string[]
}

function readSections(value: unknown): LegalSection[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => {
    if (!item || typeof item !== 'object') return []
    const record = item as Record<string, unknown>
    const heading = typeof record.heading === 'string' ? record.heading : ''
    const paragraphs = Array.isArray(record.paragraphs)
      ? record.paragraphs.filter((paragraph): paragraph is string => typeof paragraph === 'string')
      : []
    return heading === '' ? [] : [{ heading, paragraphs }]
  })
}

export function LegalPage({ page }: { page: LegalPageId }) {
  const { t } = useTranslation()
  const sections = readSections(
    t(`legal.${page}.sections`, { returnObjects: true, email: site.email }),
  )

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [page])

  return (
    <main className="mx-auto max-w-3xl px-5 py-16">
      <p className="text-xs font-semibold tracking-[0.2em] text-terracotta uppercase">{t('legal.kicker')}</p>
      <h1 className="mt-3 font-serif text-4xl text-olive sm:text-5xl">{t(`legal.${page}.title`)}</h1>
      <p className="mt-4 text-sm text-charcoal/60">
        {t('legal.updated', { date: t(`legal.${page}.updated`) })}
      </p>
      <div className="mt-10 grid gap-8">
        {sections.map((section) => (
          <section key={section.heading}>
            <h2 className="font-serif text-2xl text-olive">{section.heading}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} className="mt-3 leading-7 text-charcoal/80">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>
      <p className="mt-12 text-sm">
        <Link className="font-semibold text-terracotta" to="/">
          {t('legal.back')}
        </Link>
      </p>
    </main>
  )
}
