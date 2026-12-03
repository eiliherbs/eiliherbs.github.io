import { useTranslation } from 'react-i18next'

export function SiteFooter() {
  const { t } = useTranslation()
  return (
    <footer className="no-print border-t border-line bg-olive text-alabaster">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="font-serif text-xl tracking-[0.18em]">EILI HERBS</p>
        <div className="grid gap-1 text-alabaster/80">
          <p>{t('footer.rights')}</p>
          <p>{t('footer.note')}</p>
          <p>
            {t('footer.chamomilePhoto')}{' '}
            <a className="underline" href="https://commons.wikimedia.org/wiki/File:Matricaria_chamomilla_flower_(09).jpg">
              Alain Bigou
            </a>
            {', '}
            <a className="underline" href="https://creativecommons.org/licenses/by-sa/2.0/fr/deed.en">
              CC BY-SA 2.0 fr
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
