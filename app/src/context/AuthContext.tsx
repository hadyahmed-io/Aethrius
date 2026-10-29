import { createContext, useContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'

export interface User {
  id: string
  email: string
  name: string
  avatarUrl?: string
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (googleAccessToken: string) => Promise<void>
  devLogin: (email: string, name: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check if token exists on mount
    const token = localStorage.getItem('auth_token')
    const storedUser = localStorage.getItem('auth_user')
    if (token && storedUser) {
      setUser(JSON.parse(storedUser))
    }
    setIsLoading(false)
  }, [])

  const login = async (googleAccessToken: string) => {
    try {
      setIsLoading(true)
      
      // 1. Fetch user info from Google using access token
      const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${googleAccessToken}` }
      })
      const userInfo = await res.json()
      
      // 2. Send to our backend to create/find user and issue our own token
      const backendRes = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:4000/api'}/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userInfo })
      })
      
      const data = await backendRes.json()
      
      if (data.success && data.user) {
        setUser(data.user)
        localStorage.setItem('auth_token', data.token)
        localStorage.setItem('auth_user', JSON.stringify(data.user))
      } else {
        throw new Error(data.error || 'Login failed')
      }
      
    } catch (error) {
      console.error('Login error:', error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const devLogin = async (email: string, name: string) => {
    try {
      setIsLoading(true)
      const fakeGoogleId = `dev-id-${email.replace(/[^a-zA-Z0-9]/g, '-')}`
      const userInfo = {
        sub: fakeGoogleId,
        email: email,
        name: name,
        picture: `https://api.dicebear.com/7.x/bottts/svg?seed=${name}`
      }
      
      const backendRes = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:4000/api'}/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userInfo })
      })
      
      const data = await backendRes.json()
      
      if (data.success && data.user) {
        setUser(data.user)
        localStorage.setItem('auth_token', data.token)
        localStorage.setItem('auth_user', JSON.stringify(data.user))
      } else {
        throw new Error(data.error || 'Login failed')
      }
    } catch (error) {
      console.error('Dev Login error:', error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, devLogin, logout }}>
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
