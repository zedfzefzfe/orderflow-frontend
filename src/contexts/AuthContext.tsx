import React, { createContext, useContext, useState, useEffect } from 'react'
import {
  getToken,
  clearToken,
  decodeUser,
  loginRequest,
  registerRequest,
  type AuthUser,
} from '@/lib/auth'

interface SignupFullParams {
  boutiqueName: string
  email: string
  password: string
  whatsappNumber?: string
}

interface AuthContextType {
  user: AuthUser | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  signup: (email: string, password: string) => Promise<void>
  signupFull: (params: SignupFullParams) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = decodeUser(getToken())
    if (!stored) clearToken()
    setUser(stored)
    setLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    const u = await loginRequest(email, password)
    setUser(u)
  }

  const signup = async (email: string, password: string) => {
    const u = await registerRequest({ email, password })
    setUser(u)
  }

  // Full signup: creates the business + owner user in one backend call.
  const signupFull = async ({ boutiqueName, email, password, whatsappNumber }: SignupFullParams) => {
    const u = await registerRequest({ boutiqueName, email, password, whatsappNumber })
    setUser(u)
  }

  const logout = async () => {
    clearToken()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, signupFull, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
