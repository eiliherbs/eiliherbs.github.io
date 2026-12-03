import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Trans, useTranslation } from 'react-i18next'
import { Dialog } from '@/components/Dialog'
import { fieldClass, primaryClass } from '@/components/ui'
import { useAuth } from '@/lib/useAuth'
import { saveAccountRequest } from '@/lib/inquiries'
import { isEmail } from '@/lib/validate'

export function AccountRequestDialog() {
  const { t } = useTranslation()
  const auth = useAuth()
  const [companyName, setCompanyName] = useState('')
  const [contactName, setContactName] = useState('')
  const [email, setEmail] = useState('')
  const [vatId, setVatId] = useState('')
  const [country, setCountry] = useState('')
  const [notes, setNotes] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!companyName.trim() || !contactName.trim() || !country.trim() || !isEmail(email)) {
      setMessage('account.missing')
      return
    }
    setBusy(true)
    setMessage(null)
    try {
      const where = await saveAccountRequest({
        companyName,
        contactName,
        email,
        vatId,
        country,
        notes,
        honeypot,
      })
      setMessage(where === 'local' ? 'account.localSuccess' : 'account.success')
      setCompanyName('')
      setContactName('')
      setEmail('')
      setVatId('')
      setCountry('')
      setNotes('')
    } catch {
      setMessage('account.error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={auth.accountOpen} title={t('account.title')} onClose={auth.closeAccount}>
      <form className="grid gap-3" onSubmit={(event) => void onSubmit(event)}>
        <Field label={t('contact.company')} value={companyName} onChange={setCompanyName} required />
        <Field label={t('account.contact')} value={contactName} onChange={setContactName} required />
        <Field label={t('contact.workEmail')} value={email} onChange={setEmail} type="email" required />
        <Field label={t('contact.vat')} value={vatId} onChange={setVatId} />
        <Field label={t('contact.country')} value={country} onChange={setCountry} required />
        <label className="grid gap-1 text-sm font-medium">
          {t('contact.note')}
          <textarea className={fieldClass} rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} />
        </label>
        <Honeypot value={honeypot} onChange={setHoneypot} />
        {message ? <p className="text-sm leading-6">{t(message)}</p> : null}
        <p className="text-sm leading-6 text-charcoal/70">
          <Trans
            i18nKey="account.privacy"
            components={{
              privacy: (
                <Link className="font-semibold text-terracotta" to="/privacy" onClick={auth.closeAccount} />
              ),
            }}
          />
        </p>
        <button className={primaryClass} type="submit" disabled={busy}>
          {busy ? t('account.sending') : t('account.submit')}
        </button>
      </form>
    </Dialog>
  )
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
  required = false,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  type?: string
  required?: boolean
}) {
  return (
    <label className="grid gap-1 text-sm font-medium">
      {label}
      <input
        className={fieldClass}
        type={type}
        required={required}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  )
}

export function Honeypot({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const { t } = useTranslation()
  return (
    <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
      <label>
        {t('contact.honeypot')}
        <input
          tabIndex={-1}
          autoComplete="off"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      </label>
    </div>
  )
}
