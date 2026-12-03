import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Dialog } from '@/components/Dialog'
import { fieldClass, primaryClass, secondaryClass } from '@/components/ui'
import { useAuth } from '@/lib/useAuth'

export function LoginDialog() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const auth = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  function finish() {
    const path = auth.consumeNextPath()
    auth.closeLogin()
    setError(null)
    void navigate(path)
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    const result = await auth.signIn(email, password)
    setBusy(false)
    if (result) {
      setError(result)
      return
    }
    finish()
  }

  return (
    <Dialog open={auth.loginOpen} title={t('auth.title')} onClose={auth.closeLogin}>
      <p className="mb-5 text-sm leading-6 text-charcoal/80">{t('auth.noPublicSignup')}</p>
      <form className="grid gap-3" onSubmit={(event) => void onSubmit(event)}>
        <label className="grid gap-1 text-sm font-medium">
          {t('auth.email')}
          <input
            className={fieldClass}
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <label className="grid gap-1 text-sm font-medium">
          {t('auth.password')}
          <input
            className={fieldClass}
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        {error ? <p className="text-sm text-terracotta">{t(error)}</p> : null}
        <button className={primaryClass} type="submit" disabled={busy}>
          {busy ? t('auth.submitting') : t('auth.submit')}
        </button>
      </form>
      {auth.demoEnabled ? (
        <div className="mt-4 grid gap-2">
          <button
            className={secondaryClass}
            type="button"
            onClick={() => {
              auth.signInDemo()
              finish()
            }}
          >
            {t('auth.demo')}
          </button>
          <p className="text-xs leading-5 text-charcoal/70">{t('auth.demoNote')}</p>
        </div>
      ) : null}
      <button className="mt-5 text-sm font-semibold text-olive underline-offset-4 hover:underline" type="button" onClick={auth.openAccount}>
        {t('auth.request')}
      </button>
    </Dialog>
  )
}
