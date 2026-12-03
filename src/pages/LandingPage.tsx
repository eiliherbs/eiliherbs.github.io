import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Trans, useTranslation } from 'react-i18next'
import { Honeypot } from '@/components/AccountRequestDialog'
import { Dialog } from '@/components/Dialog'
import { HerbArtwork } from '@/components/HerbArtwork'
import { fieldClass, ghostLightClass, lightClass, primaryClass, secondaryClass } from '@/components/ui'
import { herbs, type HerbId, type HerbRecord } from '@/data/catalog'
import { mapEmbedUrl, site, toEmbedUrl } from '@/data/site'
import { useAuth } from '@/lib/useAuth'
import { saveInquiry } from '@/lib/inquiries'

export function LandingPage() {
  return (
    <main>
      <Hero />
      <Heritage />
      <Uses />
      <Catalog />
      <Estates />
      <Contact />
    </main>
  )
}

function Hero() {
  const { t } = useTranslation()
  return (
    <section className="relative overflow-hidden bg-olive-deep text-alabaster">
      <img src="/images/estate.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-olive-deep/70" />
      <div className="relative mx-auto grid min-h-[88vh] max-w-6xl content-end px-5 py-20">
        <p className="rise text-xs font-semibold tracking-[0.22em] text-gold uppercase">{t('hero.eyebrow')}</p>
        <p className="rise mt-3 font-serif text-3xl text-gold sm:text-4xl">{t('hero.motto')}</p>
        <h1 className="rise mt-4 max-w-3xl font-serif text-5xl leading-[1.05] text-alabaster sm:text-6xl">
          {t('hero.title')}
        </h1>
        <p className="rise mt-6 max-w-xl text-base leading-7 text-alabaster/85">{t('hero.subtitle')}</p>
        <div className="rise mt-8 flex flex-wrap gap-3">
          <a className={lightClass} href="#herbs">
            {t('hero.explore')}
          </a>
          <a className={ghostLightClass} href="#contact">
            {t('hero.inquiry')}
          </a>
        </div>
      </div>
    </section>
  )
}

function Heritage() {
  const { t } = useTranslation()
  const tabs = ['history', 'climate', 'harvest'] as const
  const [tab, setTab] = useState<(typeof tabs)[number]>('history')

  return (
    <section id="heritage" className="mx-auto max-w-6xl px-5 py-20">
      <h2 className="text-center font-serif text-4xl text-olive sm:text-5xl">{t('heritage.title')}</h2>
      <p className="mx-auto mt-4 max-w-2xl text-center leading-7 text-charcoal/70">{t('heritage.lead')}</p>
      <div className="mt-10 grid items-center gap-8 rounded-3xl border border-line bg-white p-6 md:grid-cols-2 md:p-10">
        <div>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label={t('heritage.title')}>
            {tabs.map((id) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                className={
                  tab === id
                    ? 'rounded-full bg-olive px-4 py-2 text-sm font-semibold text-alabaster'
                    : 'rounded-full px-4 py-2 text-sm font-medium text-charcoal/70'
                }
                onClick={() => setTab(id)}
              >
                {t(`heritage.${id}Tab`)}
              </button>
            ))}
          </div>
          <h3 className="mt-8 font-serif text-2xl text-olive">{t(`heritage.${tab}Title`)}</h3>
          <p className="mt-4 leading-7 text-charcoal/80">{t(`heritage.${tab}Text`)}</p>
        </div>
        <img src="/images/estate.jpg" alt="" className="aspect-[4/3] w-full rounded-2xl object-cover" />
      </div>
    </section>
  )
}

function Uses() {
  const { t } = useTranslation()
  const items = [
    ['uses.infusionTitle', 'uses.infusionText'],
    ['uses.culinaryTitle', 'uses.culinaryText'],
    ['uses.aromaticTitle', 'uses.aromaticText'],
    ['uses.wholesaleTitle', 'uses.wholesaleText'],
  ] as const
  return (
    <section id="herbs" className="bg-white">
      <div className="mx-auto max-w-6xl px-5 py-20">
        <p className="text-xs font-semibold tracking-[0.2em] text-terracotta uppercase">{t('uses.eyebrow')}</p>
        <h2 className="mt-3 font-serif text-4xl text-olive sm:text-5xl">{t('uses.title')}</h2>
        <p className="mt-5 max-w-3xl leading-7 text-charcoal/80">{t('uses.intro')}</p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {items.map(([title, body], index) => (
            <article key={title} className="border-t border-line pt-5">
              <p className="text-xs font-semibold tracking-[0.16em] text-gold">{`0${index + 1}`}</p>
              <h3 className="mt-2 font-serif text-3xl text-olive">{t(title)}</h3>
              <p className="mt-2 leading-7 text-charcoal/80">{t(body)}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Catalog() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { merchant, openLogin } = useAuth()
  const [selected, setSelected] = useState<HerbRecord | null>(null)

  function order(id: HerbId) {
    const path = `/b2b-portal?herb=${id}`
    if (merchant) void navigate(path)
    else openLogin(path)
  }

  return (
    <section className="mx-auto max-w-6xl px-5 py-20">
      <p className="text-xs font-semibold tracking-[0.2em] text-terracotta uppercase">{t('catalog.eyebrow')}</p>
      <h2 className="mt-3 font-serif text-4xl text-olive sm:text-5xl">{t('catalog.title')}</h2>
      <p className="mt-5 max-w-3xl leading-7 text-charcoal/80">{t('catalog.intro')}</p>
      <p className="mt-4 max-w-3xl rounded-md border border-gold/50 bg-gold/10 px-4 py-3 text-sm">{t('catalog.placeholder')}</p>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {herbs.map((herb) => (
          <article key={herb.id} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white">
            <HerbArtwork id={herb.id} alt={t(`catalog.${herb.id}Name`)} />
            <div className="flex flex-1 flex-col p-5">
              <h3 className="font-serif text-3xl leading-none text-olive">{t(`catalog.${herb.id}Name`)}</h3>
              <p className="mt-2 text-sm italic text-charcoal/70">{herb.latinName}</p>
              <p className="mt-3 flex-1 text-sm leading-6">{t(`catalog.${herb.id}Summary`)}</p>
              <p className="mt-3 text-xs font-semibold tracking-wide text-olive/70">
                {t('catalog.season')}: {t(`catalog.${herb.id}Season`)}
              </p>
              <div className="mt-5 grid gap-2">
                <button type="button" className={secondaryClass} onClick={() => setSelected(herb)}>
                  {t('catalog.viewSpecs')}
                </button>
                <button type="button" className={primaryClass} onClick={() => order(herb.id)}>
                  {t('catalog.order')}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      <Dialog open={selected !== null} title={selected ? t(`catalog.${selected.id}Name`) : ''} onClose={() => setSelected(null)}>
        {selected ? <Spec herb={selected} onOrder={() => order(selected.id)} /> : null}
      </Dialog>
    </section>
  )
}

function Spec({ herb, onOrder }: { herb: HerbRecord; onOrder: () => void }) {
  const { t } = useTranslation()
  const sizes = herb.packagingKg.join(' / ')
  return (
    <div className="grid gap-4 text-sm leading-6">
      <p className="italic text-charcoal/70">{herb.latinName}</p>
      <dl className="grid gap-3">
        <div>
          <dt className="font-semibold">{t('catalog.season')}</dt>
          <dd>{t(`catalog.${herb.id}Season`)}</dd>
        </div>
        <div>
          <dt className="font-semibold">{t('catalog.uses')}</dt>
          <dd>{t(`catalog.${herb.id}Use`)}</dd>
        </div>
        <div>
          <dt className="font-semibold">{t('catalog.moisture')}</dt>
          <dd>{t('catalog.moisturePlaceholder')}</dd>
        </div>
        <div>
          <dt className="font-semibold">{t('catalog.form')}</dt>
          <dd>{herb.forms.map((form) => t(`catalog.${form}`)).join(', ')}</dd>
        </div>
        <div>
          <dt className="font-semibold">{t('catalog.packaging')}</dt>
          <dd>{t('catalog.packagingNote', { sizes })}</dd>
        </div>
      </dl>
      <p>{t('catalog.batchSheet')}</p>
      <button type="button" className={`${primaryClass} justify-self-start`} onClick={onOrder}>
        {t('catalog.order')}
      </button>
    </div>
  )
}

function Estates() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const embed = toEmbedUrl(site.videoEmbedUrl)

  return (
    <section id="estates" className="bg-olive text-alabaster">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-20 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-gold uppercase">{t('video.eyebrow')}</p>
          <h2 className="mt-3 font-serif text-4xl sm:text-5xl">{t('video.title')}</h2>
          <p className="mt-5 leading-7 text-alabaster/80">{t('video.body')}</p>
        </div>
        <div className="relative overflow-hidden rounded-2xl bg-olive-deep">
          {site.videoLoopSrc ? (
            <video
              className="aspect-video w-full object-cover"
              autoPlay
              muted
              loop
              playsInline
              poster=""
              aria-label={t('video.frameTitle')}
            >
              <source src={site.videoLoopSrc} />
            </video>
          ) : (
            <div className="flex aspect-video items-end bg-[radial-gradient(circle_at_30%_70%,rgb(212_163_89/0.35),transparent_40%),linear-gradient(160deg,#1e2c1f,#3d5340)] p-6">
              <p className="font-serif text-3xl">{t('video.title')}</p>
            </div>
          )}
          <button type="button" className={`${lightClass} absolute right-4 bottom-4`} onClick={() => setOpen(true)}>
            {t('video.play')}
          </button>
        </div>
      </div>
      <Dialog open={open} title={t('video.frameTitle')} onClose={() => setOpen(false)}>
        {embed ? (
          <iframe
            className="aspect-video w-full rounded-md"
            src={embed}
            title={t('video.frameTitle')}
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <p className="leading-7">{t('video.missing')}</p>
        )}
      </Dialog>
    </section>
  )
}

function Contact() {
  const { t, i18n } = useTranslation()
  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [note, setNote] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (name.trim().length < 2) {
      setMessage('contact.missingName')
      return
    }
    if (contact.trim().length < 6) {
      setMessage('contact.invalidContact')
      return
    }
    if (note.trim().length < 2) {
      setMessage('contact.missingMessage')
      return
    }
    setBusy(true)
    setMessage(null)
    try {
      const where = await saveInquiry({ name, contact, message: note, honeypot })
      setMessage(where === 'local' ? 'contact.localSuccess' : 'contact.success')
      setName('')
      setContact('')
      setNote('')
    } catch {
      setMessage('contact.error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <section id="contact" className="mx-auto grid max-w-6xl gap-12 px-5 py-20 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-terracotta uppercase">{t('contact.eyebrow')}</p>
          <h2 className="mt-3 font-serif text-4xl text-olive sm:text-5xl">{t('contact.title')}</h2>
          <p className="mt-5 leading-7 text-charcoal/80">{t('contact.body')}</p>
          <p className="mt-4 leading-7 text-charcoal/80">{t('contact.aside')}</p>
          {site.contactIsPlaceholder ? (
            <p className="mt-4 rounded-md border border-gold/50 bg-gold/10 px-4 py-3 text-sm">{t('contact.placeholder')}</p>
          ) : null}
          <dl className="mt-8 grid gap-4 text-sm">
            <div>
              <dt className="font-semibold">{t('contact.address')}</dt>
              <dd>{site.address.join(', ')}</dd>
            </div>
            <div>
              <dt className="font-semibold">{t('contact.phone')}</dt>
              <dd>{site.phone || t('contact.pending')}</dd>
            </div>
            <div>
              <dt className="font-semibold">{t('contact.email')}</dt>
              <dd>
                {site.email ? (
                  <a className="font-semibold text-terracotta" href={`mailto:${site.email}`}>
                    {site.email}
                  </a>
                ) : (
                  t('contact.pending')
                )}
              </dd>
            </div>
          </dl>
        </div>
        <form className="grid gap-4 rounded-2xl border border-line bg-white p-6" onSubmit={(event) => void onSubmit(event)}>
          <label className="grid gap-1 text-sm font-medium">
            {t('contact.name')}
            <input
              className={fieldClass}
              required
              placeholder={t('contact.namePlaceholder')}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <label className="grid gap-1 text-sm font-medium">
            {t('contact.reach')}
            <input
              className={fieldClass}
              required
              placeholder={t('contact.reachPlaceholder')}
              value={contact}
              onChange={(event) => setContact(event.target.value)}
            />
          </label>
          <label className="grid gap-1 text-sm font-medium">
            {t('contact.message')}
            <textarea
              className={fieldClass}
              rows={4}
              required
              placeholder={t('contact.messagePlaceholder')}
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </label>
          <Honeypot value={honeypot} onChange={setHoneypot} />
          {message ? <p className="text-sm leading-6">{t(message)}</p> : null}
          <p className="text-sm leading-6 text-charcoal/70">
            <Trans
              i18nKey="contact.privacy"
              components={{
                privacy: <Link className="font-semibold text-terracotta" to="/privacy" />,
              }}
            />
          </p>
          <button className={primaryClass} type="submit" disabled={busy}>
            {busy ? t('contact.sending') : t('contact.submit')}
          </button>
        </form>
      </section>
      <iframe
        className="h-[28rem] w-full border-0 sm:h-[36rem]"
        title={t('contact.map')}
        src={mapEmbedUrl(i18n.language)}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </>
  )
}
