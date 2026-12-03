import { createContext } from 'react'
import type { Merchant } from '@/lib/orders'

export type AuthContextValue = {
  merchant: Merchant | null
  ready: boolean
  demoEnabled: boolean
  loginOpen: boolean
  accountOpen: boolean
  openLogin: (nextPath?: string) => void
  closeLogin: () => void
  openAccount: () => void
  closeAccount: () => void
  signIn: (email: string, password: string) => Promise<string | null>
  signInDemo: () => void
  signOut: () => Promise<void>
  consumeNextPath: () => string
}

export const AuthContext = createContext<AuthContextValue | null>(null)
