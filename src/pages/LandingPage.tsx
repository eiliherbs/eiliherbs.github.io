import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Honeypot } from '@/components/AccountRequestDialog'
import { Dialog } from '@/components/Dialog'
import { HerbArtwork } from '@/components/HerbArtwork'
import { fieldClass, ghostLightClass, lightClass, primaryClass, secondaryClass } from '@/components/ui'
import { herbs, type HerbId, type HerbRecord } from '@/data/catalog'
import { mapUrl, site, toEmbedUrl } from '@/data/site'
import { useAuth } from '@/lib/useAuth'
import { saveInquiry } from '@/lib/inquiries'
import { isEmail } from '@/lib/validate'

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
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_80%,rgb(212_163_89/0.2),transparent_50%),radial-gradient(ellipse_at_80%_10%,rgb(166_94_62/0.25),transparent_42%)]" />
      <div className="relative mx-auto grid min-h-[88vh] max-w-6xl content-end px-5 py-20">
        <p className="rise text-xs font-semibold tracking-[0.22em] text-gold uppercase">{t('hero.eyebrow')}</p>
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
  const points = [
    ['heritage.placeTitle', 'heritage.placeText'],
    ['heritage.cropsTitle', 'heritage.cropsText'],
    ['heritage.supplyTitle', 'heritage.supplyText'],
  ] as const
  return (
    <section id="heritage" className="mx-auto max-w-6xl px-5 py-20">
      <p className="text-xs font-semibold tracking-[0.2em] text-terracotta uppercase">{t('heritage.eyebrow')}</p>
      <h2 className="mt-3 max-w-2xl font-serif text-4xl text-olive sm:text-5xl">{t('heritage.title')}</h2>
      <p className="mt-6 max-w-3xl text-lg leading-8">{t('heritage.lead')}</p>
      <p className="mt-4 max-w-3xl leading-7 text-charcoal/80">{t('heritage.body')}</p>
      <p className="mt-6 max-w-3xl rounded-md border border-gold/50 bg-gold/10 px-4 py-3 text-sm">{t('heritage.placeholder')}</p>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {points.map(([title, body]) => (
          <article key={title} className="rounded-2xl border border-line bg-white p-6">
            <h3 className="font-serif text-2xl text-olive">{t(title)}</h3>
            <p className="mt-3 text-sm leading-6 text-charcoal/80">{t(body)}</p>
          </article>
        ))}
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
      <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {herbs.map((herb) => (
          <article key={herb.id} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white">
            <HerbArtwork id={herb.id} />
            <div className="flex flex-1 flex-col p-5">
              <p className="text-xs tracking-[0.14em] text-terracotta uppercase">{herb.greekName}</p>
              <h3 className="mt-2 font-serif text-3xl leading-none text-olive">{t(`catalog.${herb.id}Name`)}</h3>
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
      <button type="button" className={primaryClass} onClick={onOrder}>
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
  const { t } = useTranslation()
  const [companyName, setCompanyName] = useState('')
  const [vatId, setVatId] = useState('')
  const [country, setCountry] = useState('')
  const [email, setEmail] = useState('')
  const [selected, setSelected] = useState<HerbId[]>([])
  const [volume, setVolume] = useState('')
  const [samples, setSamples] = useState(false)
  const [notes, setNotes] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  function toggleHerb(id: HerbId) {
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!isEmail(email)) {
      setMessage('contact.invalidEmail')
      return
    }
    if (selected.length === 0) {
      setMessage('contact.missingHerbs')
      return
    }
    let volumeKg: number | null = null
    if (volume.trim() !== '') {
      const parsed = Number(volume)
      if (!Number.isFinite(parsed) || parsed < 0) {
        setMessage('contact.invalidVolume')
        return
      }
      volumeKg = parsed
    }
    setBusy(true)
    setMessage(null)
    try {
      const where = await saveInquiry({
        companyName,
        vatId,
        country,
        email,
        herbs: selected,
        volumeKg,
        requestSamples: samples,
        notes,
        honeypot,
      })
      setMessage(where === 'local' ? 'contact.localSuccess' : 'contact.success')
      setCompanyName('')
      setVatId('')
      setCountry('')
      setEmail('')
      setSelected([])
      setVolume('')
      setSamples(false)
      setNotes('')
    } catch {
      setMessage('contact.error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section id="contact" className="mx-auto grid max-w-6xl gap-12 px-5 py-20 lg:grid-cols-[0.8fr_1.2fr]">
      <div>
        <p className="text-xs font-semibold tracking-[0.2em] text-terracotta uppercase">{t('contact.eyebrow')}</p>
        <h2 className="mt-3 font-serif text-4xl text-olive sm:text-5xl">{t('contact.title')}</h2>
        <p className="mt-5 leading-7 text-charcoal/80">{t('contact.body')}</p>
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
            <dd>{site.email || t('contact.pending')}</dd>
          </div>
        </dl>
        <a className="mt-6 inline-flex text-sm font-semibold text-terracotta" href={mapUrl()} target="_blank" rel="noreferrer">
          {t('contact.map')}
        </a>
      </div>
      <form className="grid gap-4 rounded-2xl border border-line bg-white p-6" onSubmit={(event) => void onSubmit(event)}>
        <label className="grid gap-1 text-sm font-medium">
          {t('contact.company')}
          <input className={fieldClass} required value={companyName} onChange={(event) => setCompanyName(event.target.value)} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-medium">
            {t('contact.vat')}
            <input className={fieldClass} value={vatId} onChange={(event) => setVatId(event.target.value)} />
          </label>
          <label className="grid gap-1 text-sm font-medium">
            {t('contact.country')}
            <input className={fieldClass} required value={country} onChange={(event) => setCountry(event.target.value)} />
          </label>
        </div>
        <label className="grid gap-1 text-sm font-medium">
          {t('contact.workEmail')}
          <input className={fieldClass} type="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <fieldset className="grid gap-2">
          <legend className="text-sm font-medium">{t('contact.herbs')}</legend>
          {herbs.map((herb) => (
            <label key={herb.id} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={selected.includes(herb.id)}
                onChange={() => toggleHerb(herb.id)}
              />
              {t(`catalog.${herb.id}Name`)}
            </label>
          ))}
        </fieldset>
        <label className="grid gap-1 text-sm font-medium">
          {t('contact.volume')}
          <input className={fieldClass} inputMode="decimal" value={volume} onChange={(event) => setVolume(event.target.value)} />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={samples} onChange={(event) => setSamples(event.target.checked)} />
          {t('contact.samples')}
        </label>
        <label className="grid gap-1 text-sm font-medium">
          {t('contact.note')}
          <textarea className={fieldClass} rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} />
        </label>
        <Honeypot value={honeypot} onChange={setHoneypot} />
        {message ? <p className="text-sm leading-6">{t(message)}</p> : null}
        <button className={primaryClass} type="submit" disabled={busy}>
          {busy ? t('contact.sending') : t('contact.submit')}
        </button>
      </form>
    </section>
  )
}
