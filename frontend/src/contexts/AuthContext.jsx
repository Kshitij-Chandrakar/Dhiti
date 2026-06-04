import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

import { apiClient, REFRESH_STORAGE_KEY, TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../lib/apiClient'

const AuthContext = createContext(null)

function readStoredUser() {
  const rawUser = localStorage.getItem(USER_STORAGE_KEY)
  if (!rawUser) {
    return null
  }

  try {
    return JSON.parse(rawUser)
  } catch {
    localStorage.removeItem(USER_STORAGE_KEY)
    return null
  }
}

function persistSession({ accessToken, refreshToken, user }) {
  localStorage.setItem(TOKEN_STORAGE_KEY, accessToken)
  localStorage.setItem(REFRESH_STORAGE_KEY, refreshToken)
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user))
}

function clearSession() {
  localStorage.removeItem(TOKEN_STORAGE_KEY)
  localStorage.removeItem(REFRESH_STORAGE_KEY)
  localStorage.removeItem(USER_STORAGE_KEY)
}

function normalizeApiError(error, fallbackMessage) {
  return (
    error?.response?.data?.detail ||
    error?.response?.data?.message ||
    error?.message ||
    fallbackMessage
  )
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readStoredUser())
  const [isInitializing, setIsInitializing] = useState(true)

  const syncCurrentUser = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY)
    if (!token) {
      setUser(null)
      return
    }

    try {
      const response = await apiClient.get('/auth/me')
      setUser(response.data)
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.data))
    } catch {
      clearSession()
      setUser(null)
    }
  }, [])

  useEffect(() => {
    let mounted = true

    const bootstrap = async () => {
      await syncCurrentUser()
      if (mounted) {
        setIsInitializing(false)
      }
    }

    bootstrap()
    return () => {
      mounted = false
    }
  }, [syncCurrentUser])

  const login = useCallback(async ({ email, password }) => {
    try {
      const formBody = new URLSearchParams({
        username: email,
        password,
      })
      const response = await apiClient.post('/auth/login', formBody, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      })

      const payload = response.data
      persistSession({
        accessToken: payload.access_token,
        refreshToken: payload.refresh_token,
        user: payload.user,
      })
      setUser(payload.user)
      return { ok: true }
    } catch (error) {
      return { ok: false, error: normalizeApiError(error, 'Login failed. Please try again.') }
    }
  }, [])

  const register = useCallback(
    async ({ username, email, password }) => {
      try {
        await apiClient.post('/auth/register', { username, email, password })
      } catch (error) {
        return { ok: false, error: normalizeApiError(error, 'Registration failed. Please try again.') }
      }

      return login({ email, password })
    },
    [login],
  )

  const logout = useCallback(async () => {
    const refreshToken = localStorage.getItem(REFRESH_STORAGE_KEY)
    try {
      if (refreshToken) {
        await apiClient.post('/auth/logout', { refresh_token: refreshToken })
      }
    } catch {
      // Logout should still clear local session even if API call fails.
    } finally {
      clearSession()
      setUser(null)
    }
  }, [])

  const value = useMemo(
    () => ({
      user,
      isInitializing,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      syncCurrentUser,
    }),
    [user, isInitializing, login, register, logout, syncCurrentUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
