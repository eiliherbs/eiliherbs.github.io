import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { AuthContext, type AuthContextValue } from '@/lib/auth-context'
import { demoMerchant, type Merchant } from '@/lib/orders'
import { isDemoEnabled } from '@/lib/env'
import { supabase } from '@/lib/supabase'

const demoSessionKey = 'eili-demo'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

async function loadMerchant(userId: string, email: string): Promise<Merchant | null> {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('merchants')
    .select('company_name, approved')
    .eq('id', userId)
    .maybeSingle()
  if (error || !isRecord(data) || data.approved !== true) return null
  const companyName = typeof data.company_name === 'string' && data.company_name.trim() !== ''
    ? data.company_name
    : email
  return { id: userId, email, companyName, source: 'supabase' }
}

function readDemoSession(): boolean {
  if (!isDemoEnabled) return false
  try {
    return sessionStorage.getItem(demoSessionKey) === '1'
  } catch {
    return false
  }
}

function writeDemoSession(active: boolean): void {
  try {
    if (active) sessionStorage.setItem(demoSessionKey, '1')
    else sessionStorage.removeItem(demoSessionKey)
  } catch {
    /* Ignore storage failures. The in-memory session still works. */
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [merchant, setMerchant] = useState<Merchant | null>(() =>
    !supabase && readDemoSession() ? demoMerchant : null,
  )
  const [ready, setReady] = useState(!supabase)
  const [loginOpen, setLoginOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const nextPath = useRef('/b2b-portal')

  useEffect(() => {
    if (!supabase) return
    let active = true

    void supabase.auth.getSession().then(({ data }) => {
      if (!active || data.session) return
      setMerchant(readDemoSession() ? demoMerchant : null)
      setReady(true)
    })

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return
      if (!session?.user) {
        setMerchant(readDemoSession() ? demoMerchant : null)
        setReady(true)
        return
      }
      const user = session.user
      void loadMerchant(user.id, user.email ?? '').then((loaded) => {
        if (!active) return
        if (!loaded) {
          setMerchant(null)
          void supabase?.auth.signOut()
          return
        }
        writeDemoSession(false)
        setMerchant(loaded)
        setReady(true)
      })
    })

    return () => {
      active = false
      subscription.subscription.unsubscribe()
    }
  }, [])

  const openLogin = useCallback((path = '/b2b-portal') => {
    nextPath.current = path
    setLoginOpen(true)
  }, [])

  const closeLogin = useCallback(() => setLoginOpen(false), [])
  const openAccount = useCallback(() => {
    setLoginOpen(false)
    setAccountOpen(true)
  }, [])
  const closeAccount = useCallback(() => setAccountOpen(false), [])

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) return 'auth.notConfigured'
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    if (error || !data.user) return 'auth.error'
    const loaded = await loadMerchant(data.user.id, data.user.email ?? email.trim())
    if (!loaded) {
      await supabase.auth.signOut()
      return 'auth.notApproved'
    }
    writeDemoSession(false)
    setMerchant(loaded)
    return null
  }, [])

  const signInDemo = useCallback(() => {
    if (!isDemoEnabled) return
    writeDemoSession(true)
    setMerchant(demoMerchant)
  }, [])

  const signOut = useCallback(async () => {
    writeDemoSession(false)
    if (supabase) await supabase.auth.signOut()
    setMerchant(null)
  }, [])

  const consumeNextPath = useCallback(() => {
    const path = nextPath.current
    nextPath.current = '/b2b-portal'
    return path
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      merchant,
      ready,
      demoEnabled: isDemoEnabled,
      loginOpen,
      accountOpen,
      openLogin,
      closeLogin,
      openAccount,
      closeAccount,
      signIn,
      signInDemo,
      signOut,
      consumeNextPath,
    }),
    [
      merchant,
      ready,
      loginOpen,
      accountOpen,
      openLogin,
      closeLogin,
      openAccount,
      closeAccount,
      signIn,
      signInDemo,
      signOut,
      consumeNextPath,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
