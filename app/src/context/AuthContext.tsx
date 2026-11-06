import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import type { ReactNode } from 'react'
import { authApi, setMemoryCsrfToken } from '../lib/api'

export interface User {
  id: string
  email: string
  name: string
  avatarUrl?: string | null
  subscriptionTier?: string
  tokenBalance?: number
  settings?: string
}

interface AuthConfig {
  googleConfigured: boolean
  devAuthEnabled: boolean
  environment: string
}

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  authConfig: AuthConfig
  login: (googleAccessToken: string) => Promise<void>
  loginWithIdToken: (idToken: string) => Promise<void>
  devLogin: (email: string, name?: string) => Promise<void>
  updateUserSettings: (data: { name?: string; settings?: Record<string, any> }) => Promise<void>
  logout: () => Promise<void>
  refreshSession: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [authConfig, setAuthConfig] = useState<AuthConfig>({
    googleConfigured: true,
    devAuthEnabled: import.meta.env.DEV,
    environment: import.meta.env.MODE
  })

  const refreshSession = useCallback(async () => {
    setIsLoading(true)
    const savedPersona = localStorage.getItem('aetherius_active_persona')
    if (savedPersona) {
      try {
        const parsed = JSON.parse(savedPersona)
        setUser(parsed)
      } catch {
        // ignore
      }
    }

    try {
      const [configRes, meRes] = await Promise.all([authApi.getConfig(), authApi.me()])

      if (configRes.data) {
        setAuthConfig(configRes.data)
      }

      if (meRes.data?.authenticated && meRes.data.user) {
        if (meRes.data.csrfToken) {
          setMemoryCsrfToken(meRes.data.csrfToken)
        }
        setUser(meRes.data.user)
        localStorage.setItem('aetherius_active_persona', JSON.stringify(meRes.data.user))
      } else if (!savedPersona) {
        // Auto-seed default persona
        const defaultUser: User = {
          id: 'dev-user-id',
          email: 'veilmaster@aetherius.io',
          name: 'Eldrin the Astral Seeker',
          avatarUrl: '/assets/raven-epic.jpg',
          subscriptionTier: 'ARCHITECT',
          tokenBalance: 500,
        }
        setUser(defaultUser)
        localStorage.setItem('aetherius_active_persona', JSON.stringify(defaultUser))
      }
    } catch {
      // Backend offline fallback
      if (!savedPersona) {
        const defaultUser: User = {
          id: 'dev-user-id',
          email: 'veilmaster@aetherius.io',
          name: 'Eldrin the Astral Seeker',
          avatarUrl: '/assets/raven-epic.jpg',
          subscriptionTier: 'ARCHITECT',
          tokenBalance: 500,
        }
        setUser(defaultUser)
        localStorage.setItem('aetherius_active_persona', JSON.stringify(defaultUser))
      }
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshSession()
  }, [refreshSession])

  const login = async (googleAccessToken: string) => {
    setIsLoading(true)
    try {
      const res = await authApi.googleLogin({ accessToken: googleAccessToken })
      if (res.error || !res.data?.success || !res.data?.user) {
        throw new Error(res.error || 'Google authentication verification failed on the server.')
      }
      if (res.data.csrfToken) {
        setMemoryCsrfToken(res.data.csrfToken)
      }
      setUser(res.data.user)
      localStorage.setItem('aetherius_active_persona', JSON.stringify(res.data.user))
    } finally {
      setIsLoading(false)
    }
  }

  const loginWithIdToken = async (idToken: string) => {
    setIsLoading(true)
    try {
      const res = await authApi.googleLogin({ idToken })
      if (res.error || !res.data?.success || !res.data?.user) {
        throw new Error(res.error || 'Google ID token verification failed on the server.')
      }
      if (res.data.csrfToken) {
        setMemoryCsrfToken(res.data.csrfToken)
      }
      setUser(res.data.user)
      localStorage.setItem('aetherius_active_persona', JSON.stringify(res.data.user))
    } finally {
      setIsLoading(false)
    }
  }

  const devLogin = async (email: string, name?: string) => {
    setIsLoading(true)
    try {
      const res = await authApi.devLogin({ email, name })
      if (res.data?.user) {
        if (res.data.csrfToken) {
          setMemoryCsrfToken(res.data.csrfToken)
        }
        setUser(res.data.user)
        localStorage.setItem('aetherius_active_persona', JSON.stringify(res.data.user))
        setIsLoading(false)
        return
      }
    } catch {
      // Backend is offline: fallback to client persona
    }

    const fallbackUser: User = {
      id: `user-${email.replace(/[^a-zA-Z0-9]/g, '_')}`,
      email,
      name: name || 'Archivist Persona',
      avatarUrl: '/assets/raven-epic.jpg',
      subscriptionTier: 'ARCHITECT',
      tokenBalance: 500,
    }
    setUser(fallbackUser)
    localStorage.setItem('aetherius_active_persona', JSON.stringify(fallbackUser))
    setIsLoading(false)
  }

  const updateUserSettings = async (data: { name?: string; settings?: Record<string, any> }) => {
    const res = await authApi.updateSettings(data)
    if (res.data?.user) {
      setUser(res.data.user)
    }
  }

  const logout = async () => {
    try {
      await authApi.logout()
    } finally {
      setMemoryCsrfToken(null)
      setUser(null)
      localStorage.removeItem('aetherius_active_persona')
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        authConfig,
        login,
        loginWithIdToken,
        devLogin,
        updateUserSettings,
        logout,
        refreshSession
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
