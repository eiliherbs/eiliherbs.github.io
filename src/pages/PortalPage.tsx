import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { fieldClass, primaryClass, secondaryClass } from '@/components/ui'
import {
  herbs as localHerbs,
  isHerbForm,
  isHerbId,
  quantityIssue,
  type HerbForm,
  type HerbId,
  type HerbRecord,
} from '@/data/catalog'
import { site, shippingTierForWeight } from '@/data/site'
import { useAuth } from '@/lib/useAuth'
import { formatDate, formatEur, formatKg } from '@/lib/format'
import {
  loadRemoteCatalog,
  orderErrorKey,
  submitWholesaleOrder,
  type OrderLineInput,
  type ProformaOrder,
} from '@/lib/orders'

type Selection = { form: HerbForm; quantityKg: number }
type CatalogState = 'local' | 'live' | 'fallback' | 'loading'

function initialSelections(catalog: readonly HerbRecord[]): Record<HerbId, Selection> {
  const entries = catalog.map((herb) => [
    herb.id,
    { form: herb.forms[0] ?? 'whole', quantityKg: herb.moqKg },
  ])
  return Object.fromEntries(entries) as Record<HerbId, Selection>
}

export function PortalPage() {
  const { t, i18n } = useTranslation()
  const auth = useAuth()
  const [params] = useSearchParams()
  const merchantId = auth.merchant?.source === 'supabase' ? auth.merchant.id : null
  const [remote, setRemote] = useState<{ id: string; rows: readonly HerbRecord[] | null } | null>(null)
  const remoteReady = merchantId !== null && remote?.id === merchantId
  const catalog = remoteReady && remote.rows ? remote.rows : localHerbs
  const catalogState: CatalogState =
    merchantId === null ? 'local' : !remoteReady ? 'loading' : remote.rows ? 'live' : 'fallback'
  const catalogKey = catalog.map((herb) => `${herb.id}:${herb.moqKg}:${herb.pricePerKgEur}:${herb.forms.join('+')}`).join('|')
  const [knownCatalogKey, setKnownCatalogKey] = useState(catalogKey)
  const [selections, setSelections] = useState<Record<HerbId, Selection>>(() => initialSelections(localHerbs))
  if (knownCatalogKey !== catalogKey) {
    setKnownCatalogKey(catalogKey)
    setSelections(initialSelections(catalog))
  }
  const [cart, setCart] = useState<OrderLineInput[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [notes, setNotes] = useState('')
  const [rowMessage, setRowMessage] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [order, setOrder] = useState<ProformaOrder | null>(null)

  useEffect(() => {
    if (!merchantId) return
    let active = true
    void loadRemoteCatalog().then((rows) => {
      if (!active) return
      setRemote({ id: merchantId, rows })
    })
    return () => {
      active = false
    }
  }, [merchantId])

  useEffect(() => {
    const herb = params.get('herb')
    if (!herb || !isHerbId(herb)) return
    document.getElementById(`product-${herb}`)?.scrollIntoView({ block: 'center' })
  }, [params, auth.merchant, catalogState])

  const totals = useMemo(() => {
    const lines = cart.map((line) => {
      const herb = catalog.find((item) => item.id === line.productId)
      const unit = herb?.pricePerKgEur ?? 0
      return { ...line, unit, lineTotal: unit * line.quantityKg }
    })
    const weight = lines.reduce((sum, line) => sum + line.quantityKg, 0)
    const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0)
    return { lines, weight, subtotal, tier: shippingTierForWeight(weight) }
  }, [cart, catalog])

  function updateSelection(id: HerbId, patch: Partial<Selection>) {
    setSelections((current) => {
      const existing = current[id]
      if (!existing) return current
      return { ...current, [id]: { ...existing, ...patch } }
    })
  }

  function add(herb: HerbRecord) {
    const selection = selections[herb.id]
    if (!selection) return
    const issue = quantityIssue(herb, selection.quantityKg)
    if (issue === 'belowMoq') {
      setRowMessage(t('portal.belowMoq', { moq: herb.moqKg }))
      return
    }
    if (issue === 'badStep') {
      setRowMessage(t('portal.badStep', { step: herb.incrementKg }))
      return
    }
    setRowMessage(null)
    setCart((current) => {
      const index = current.findIndex((line) => line.productId === herb.id && line.form === selection.form)
      if (index === -1) {
        return [...current, { productId: herb.id, form: selection.form, quantityKg: selection.quantityKg }]
      }
      return current.map((line, lineIndex) =>
        lineIndex === index ? { ...line, quantityKg: line.quantityKg + selection.quantityKg } : line,
      )
    })
    setCartOpen(true)
  }

  async function submit() {
    if (!auth.merchant) return
    for (const line of cart) {
      const herb = catalog.find((item) => item.id === line.productId)
      if (!herb) {
        setFormError(t('portal.error'))
        return
      }
      const issue = quantityIssue(herb, line.quantityKg)
      if (issue === 'belowMoq') {
        setFormError(t('portal.belowMoq', { moq: herb.moqKg }))
        return
      }
      if (issue === 'badStep') {
        setFormError(t('portal.badStep', { step: herb.incrementKg }))
        return
      }
    }
    if (cart.length === 0) {
      setFormError(t('portal.empty'))
      return
    }
    setBusy(true)
    setFormError(null)
    try {
      const next = await submitWholesaleOrder(auth.merchant, cart, notes.trim(), catalog)
      setOrder(next)
      setCart([])
      setCartOpen(false)
    } catch (error) {
      const message = error instanceof Error ? error.message : ''
      setFormError(t(orderErrorKey(message)))
    } finally {
      setBusy(false)
    }
  }

  if (!auth.ready) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-20">
        <p>{t('portal.loading')}</p>
      </main>
    )
  }

  if (!auth.merchant) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-20">
        <p className="text-xs font-semibold tracking-[0.2em] text-terracotta uppercase">{t('nav.portalOpen')}</p>
        <h1 className="mt-3 font-serif text-5xl text-olive">{t('portal.gateTitle')}</h1>
        <p className="mt-5 leading-7 text-charcoal/80">{t('portal.gateBody')}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" className={primaryClass} onClick={() => auth.openLogin('/b2b-portal')}>
            {t('portal.signIn')}
          </button>
          <button type="button" className={secondaryClass} onClick={auth.openAccount}>
            {t('auth.request')}
          </button>
        </div>
      </main>
    )
  }

  if (order) {
    return (
      <main className="mx-auto max-w-4xl px-5 py-12">
        <Proforma order={order} language={i18n.language} onReset={() => setOrder(null)} />
      </main>
    )
  }

  const placeholder = catalog.some((herb) => herb.figuresArePlaceholder)

  return (
    <main className="mx-auto max-w-6xl px-5 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-terracotta uppercase">{auth.merchant.companyName}</p>
          <h1 className="mt-2 font-serif text-5xl text-olive">{t('portal.title')}</h1>
        </div>
        <button type="button" className={secondaryClass} onClick={() => setCartOpen(true)}>
          {t('portal.openCart')} · {t('portal.count', { count: cart.length })}
        </button>
      </div>
      <p className="mt-4 max-w-3xl leading-7 text-charcoal/80">{t('portal.intro')}</p>
      {auth.merchant.source === 'demo' ? <Notice>{t('portal.demoBanner')}</Notice> : null}
      {placeholder ? <Notice>{t('portal.placeholderBanner')}</Notice> : null}
      {catalogState === 'live' && !placeholder ? <Notice>{t('portal.liveBanner')}</Notice> : null}
      {catalogState === 'fallback' ? <Notice>{t('portal.catalogFallback')}</Notice> : null}
      {rowMessage ? <p className="mt-4 text-sm text-terracotta">{rowMessage}</p> : null}

      <div className="mt-8 hidden grid-cols-12 gap-3 px-4 text-xs font-semibold tracking-wide text-charcoal/60 uppercase md:grid">
        <span className="col-span-3">{t('proforma.herb')}</span>
        <span className="col-span-2">{t('portal.price')}</span>
        <span className="col-span-2">{t('portal.moq')}</span>
        <span className="col-span-2">{t('portal.stock')}</span>
        <span className="col-span-3">{t('portal.qty')}</span>
      </div>
      <div className="mt-3 grid gap-4">
        {catalog.map((herb) => {
          const selection = selections[herb.id]
          if (!selection) return null
          return (
            <article key={herb.id} id={`product-${herb.id}`} className="rounded-2xl border border-line bg-white p-4 md:grid md:grid-cols-12 md:items-center md:gap-3">
              <div className="md:col-span-3">
                <p className="font-semibold">{t(`catalog.${herb.id}Name`)}</p>
                <p className="text-xs italic text-charcoal/60">{herb.latinName}</p>
              </div>
              <p className="mt-3 text-sm md:col-span-2 md:mt-0">{formatEur(herb.pricePerKgEur, i18n.language)}</p>
              <p className="text-sm md:col-span-2">{formatKg(herb.moqKg, i18n.language)}</p>
              <p className="text-sm md:col-span-2">{t(`catalog.${herb.stockStatus}`)}</p>
              <div className="mt-3 grid gap-2 md:col-span-3 md:mt-0">
                <select
                  className={fieldClass}
                  aria-label={t('portal.form')}
                  value={selection.form}
                  onChange={(event) => {
                    const value = event.target.value
                    if (isHerbForm(value) && herb.forms.includes(value)) onChangeForm(updateSelection, herb.id, value)
                  }}
                >
                  {herb.forms.map((form) => (
                    <option key={form} value={form}>
                      {t(`catalog.${form}`)}
                    </option>
                  ))}
                </select>
                <div className="flex flex-wrap gap-1">
                  {[5, 10, 25].map((kg) => (
                    <button
                      key={kg}
                      type="button"
                      className="rounded-full border border-line px-2 py-1 text-xs"
                      onClick={() => updateSelection(herb.id, { quantityKg: selection.quantityKg + kg })}
                    >
                      {t('portal.step', { kg })}
                    </button>
                  ))}
                </div>
                <input
                  className={fieldClass}
                  aria-label={t('portal.qty')}
                  inputMode="numeric"
                  value={selection.quantityKg}
                  onChange={(event) => updateSelection(herb.id, { quantityKg: Number(event.target.value) })}
                />
                <button type="button" className={primaryClass} onClick={() => add(herb)}>
                  {t('portal.add')}
                </button>
              </div>
            </article>
          )
        })}
      </div>

      {cartOpen ? (
        <CartDrawer
          lines={totals.lines}
          weight={totals.weight}
          subtotal={totals.subtotal}
          tier={totals.tier}
          notes={notes}
          error={formError}
          busy={busy}
          language={i18n.language}
          onNotes={setNotes}
          onClose={() => setCartOpen(false)}
          onRemove={(index) => setCart((current) => current.filter((_, lineIndex) => lineIndex !== index))}
          onQuantity={(index, quantityKg) =>
            setCart((current) => current.map((item, lineIndex) => (lineIndex === index ? { ...item, quantityKg } : item)))
          }
          onSubmit={() => void submit()}
        />
      ) : null}
    </main>
  )
}

function onChangeForm(
  update: (id: HerbId, patch: Partial<Selection>) => void,
  id: HerbId,
  form: HerbForm,
) {
  update(id, { form })
}

function Notice({ children }: { children: ReactNode }) {
  return <p className="mt-4 max-w-3xl rounded-md border border-gold/50 bg-gold/10 px-4 py-3 text-sm leading-6">{children}</p>
}

function CartDrawer({
  lines,
  weight,
  subtotal,
  tier,
  notes,
  error,
  busy,
  language,
  onNotes,
  onClose,
  onRemove,
  onQuantity,
  onSubmit,
}: {
  lines: Array<OrderLineInput & { unit: number; lineTotal: number }>
  weight: number
  subtotal: number
  tier: ReturnType<typeof shippingTierForWeight>
  notes: string
  error: string | null
  busy: boolean
  language: string
  onNotes: (value: string) => void
  onClose: () => void
  onRemove: (index: number) => void
  onQuantity: (index: number, quantityKg: number) => void
  onSubmit: () => void
}) {
  const { t } = useTranslation()
  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end bg-charcoal/40">
      <button type="button" className="h-full flex-1" aria-label={t('auth.close')} onClick={onClose} />
      <aside className="flex h-full w-full max-w-md flex-col bg-alabaster p-6 shadow-2xl" role="dialog" aria-label={t('portal.cart')}>
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-3xl text-olive">{t('portal.cart')}</h2>
          <button type="button" className="text-sm font-semibold text-terracotta" onClick={onClose}>
            {t('auth.close')}
          </button>
        </div>
        {lines.length === 0 ? <p className="mt-6 text-sm">{t('portal.empty')}</p> : null}
        <ul className="mt-4 grid flex-1 content-start gap-3 overflow-y-auto">
          {lines.map((line, index) => (
            <li key={`${line.productId}-${line.form}`} className="rounded-xl border border-line bg-white p-3 text-sm">
              <div className="flex items-start justify-between gap-3">
                <p className="font-semibold">{t(`catalog.${line.productId}Name`)}</p>
                <button type="button" className="text-terracotta" onClick={() => onRemove(index)}>
                  {t('portal.remove')}
                </button>
              </div>
              <p className="text-charcoal/70">{t(`catalog.${line.form}`)}</p>
              <label className="mt-2 grid gap-1">
                {t('portal.qty')}
                <input
                  className={fieldClass}
                  inputMode="numeric"
                  value={line.quantityKg}
                  onChange={(event) => {
                    const quantityKg = Number(event.target.value)
                    onQuantity(index, Number.isFinite(quantityKg) ? quantityKg : 0)
                  }}
                />
              </label>
              <p className="mt-2">{formatEur(line.lineTotal, language)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-4 grid gap-1 border-t border-line pt-4 text-sm">
          <div className="flex justify-between">
            <dt>{t('portal.weight')}</dt>
            <dd>{formatKg(weight, language)}</dd>
          </div>
          <div className="flex justify-between font-semibold">
            <dt>{t('portal.subtotal')}</dt>
            <dd>{formatEur(subtotal, language)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>{t('portal.tier')}</dt>
            <dd>{t(`portal.${tier}`)}</dd>
          </div>
        </dl>
        <p className="mt-2 text-xs leading-5 text-charcoal/70">{t('portal.tierNote')}</p>
        <label className="mt-3 grid gap-1 text-sm font-medium">
          {t('portal.notes')}
          <textarea className={fieldClass} rows={3} maxLength={2000} value={notes} onChange={(event) => onNotes(event.target.value)} />
        </label>
        {error ? <p className="mt-3 text-sm text-terracotta">{error}</p> : null}
        <button type="button" className={`${primaryClass} mt-4`} disabled={busy || lines.length === 0} onClick={onSubmit}>
          {busy ? t('portal.submitting') : t('portal.submit')}
        </button>
      </aside>
    </div>
  )
}

function Proforma({
  order,
  language,
  onReset,
}: {
  order: ProformaOrder
  language: string
  onReset: () => void
}) {
  const { t } = useTranslation()
  return (
    <article>
      <div className="no-print mb-6 flex flex-wrap gap-3">
        <button type="button" className={primaryClass} onClick={() => window.print()}>
          {t('proforma.print')}
        </button>
        <button type="button" className={secondaryClass} onClick={onReset}>
          {t('proforma.back')}
        </button>
      </div>
      <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
        <p className="font-serif text-sm tracking-[0.22em] text-olive">EILI HERBS</p>
        <h1 className="mt-2 font-serif text-4xl text-olive">{t('proforma.title')}</h1>
        <p className="mt-2 text-sm text-charcoal/70">{site.address.join(', ')}</p>
        <dl className="mt-6 grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-semibold">{t('proforma.reference')}</dt>
            <dd>{order.reference}</dd>
          </div>
          <div>
            <dt className="font-semibold">{t('proforma.date')}</dt>
            <dd>{formatDate(order.createdAt, language)}</dd>
          </div>
          <div>
            <dt className="font-semibold">{t('proforma.buyer')}</dt>
            <dd>
              {order.merchantName}
              <br />
              {order.merchantEmail}
            </dd>
          </div>
          <div>
            <dt className="font-semibold">{t('portal.tier')}</dt>
            <dd>{t(`portal.${order.shippingTierId}`)}</dd>
          </div>
        </dl>
        <table className="mt-6 w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line">
              <th className="py-2 font-medium">{t('proforma.herb')}</th>
              <th className="py-2 font-medium">{t('proforma.form')}</th>
              <th className="py-2 font-medium">{t('proforma.qty')}</th>
              <th className="py-2 font-medium">{t('proforma.unit')}</th>
              <th className="py-2 font-medium">{t('proforma.line')}</th>
            </tr>
          </thead>
          <tbody>
            {order.lines.map((line) => (
              <tr key={`${line.productId}-${line.form}`} className="border-b border-line">
                <td className="py-2">{t(`catalog.${line.productId}Name`)}</td>
                <td className="py-2">{t(`catalog.${line.form}`)}</td>
                <td className="py-2">{formatKg(line.quantityKg, language)}</td>
                <td className="py-2">{formatEur(line.unitPriceEur, language)}</td>
                <td className="py-2">{formatEur(line.lineTotalEur, language)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="mt-4 grid gap-1 text-sm">
          <div className="flex justify-between">
            <dt>{t('portal.weight')}</dt>
            <dd>{formatKg(order.totalWeightKg, language)}</dd>
          </div>
          <div className="flex justify-between font-semibold">
            <dt>{t('portal.subtotal')}</dt>
            <dd>{formatEur(order.subtotalEur, language)}</dd>
          </div>
        </dl>
        {order.notes ? (
          <p className="mt-4 text-sm">
            <span className="font-semibold">{t('proforma.notes')}: </span>
            {order.notes}
          </p>
        ) : null}
        <p className="mt-6 text-sm leading-6">{t('proforma.disclaimer')}</p>
        <p className="mt-2 text-sm leading-6">{t('portal.tierNote')}</p>
        {order.pricesArePlaceholder ? <p className="mt-2 text-sm">{t('proforma.placeholderPrices')}</p> : null}
      </div>
    </article>
  )
}
