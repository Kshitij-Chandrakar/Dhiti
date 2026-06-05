/* eslint-disable react-refresh/only-export-components */
import { useQueryClient } from '@tanstack/react-query'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { apiClient, REFRESH_STORAGE_KEY, TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../lib/apiClient'

const AuthContext = createContext(null)
const DISABLED_ACCOUNT_MESSAGE = 'Your account has been disabled by the administrator.'
const DISABLED_ACCOUNT_SIGNOUT_DELAY_MS = 3000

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
  // Keep the current session in localStorage so refresh works after reload.
  localStorage.setItem(TOKEN_STORAGE_KEY, accessToken)
  localStorage.setItem(REFRESH_STORAGE_KEY, refreshToken)
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user))
}

function clearSession() {
  localStorage.removeItem(TOKEN_STORAGE_KEY)
  localStorage.removeItem(REFRESH_STORAGE_KEY)
  localStorage.removeItem(USER_STORAGE_KEY)
}

function hasStoredSession() {
  return Boolean(
    localStorage.getItem(TOKEN_STORAGE_KEY) ||
      localStorage.getItem(REFRESH_STORAGE_KEY) ||
      localStorage.getItem(USER_STORAGE_KEY),
  )
}

function isDisabledAccountError(error) {
  const detail = error?.response?.data?.detail
  return (
    error?.response?.status === 403 &&
    typeof detail === 'string' &&
    detail.toLowerCase().includes('disabled')
  )
}

function normalizeApiError(error, fallbackMessage) {
  const detail = error?.response?.data?.detail
  if (isDisabledAccountError(error)) {
    return DISABLED_ACCOUNT_MESSAGE
  }

  return (
    detail ||
    error?.response?.data?.message ||
    error?.message ||
    fallbackMessage
  )
}

function DisabledAccountModal() {
  return (
    <div className="fixed inset-0 z-[9999] grid place-items-center bg-[#111827]/45 px-4 backdrop-blur-sm">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="disabled-account-title"
        aria-describedby="disabled-account-message"
        className="w-full max-w-md rounded-[24px] border border-[#F3E8FF] bg-white p-6 text-center shadow-[0_28px_90px_rgba(17,24,39,0.22)]"
      >
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#F5F3FF] text-[#8B5CF6]">
          <span className="text-2xl font-black" aria-hidden="true">
            !
          </span>
        </div>
        <h2 id="disabled-account-title" className="mt-5 text-xl font-bold text-[#111827]">
          Account Disabled
        </h2>
        <p id="disabled-account-message" className="mt-3 text-sm leading-6 text-[#6B7280]">
          Your account has been disabled by the administrator.
          <br />
          If you believe this is a mistake, please contact support.
          <br />
          You will be signed out automatically in 3 seconds.
        </p>
      </div>
    </div>
  )
}

export function AuthProvider({ children }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [user, setUser] = useState(() => readStoredUser())
  const [isInitializing, setIsInitializing] = useState(true)
  const [isDisabledAccountModalVisible, setIsDisabledAccountModalVisible] = useState(false)
  const disabledAccountTimerRef = useRef(null)

  const completeDisabledAccountSignOut = useCallback(() => {
    clearSession()
    queryClient.clear()
    setUser(null)
    setIsInitializing(false)
    setIsDisabledAccountModalVisible(false)
    disabledAccountTimerRef.current = null
    navigate('/', { replace: true })
  }, [navigate, queryClient])

  const beginDisabledAccountSignOut = useCallback(() => {
    if (!hasStoredSession()) {
      return false
    }

    setIsDisabledAccountModalVisible(true)

    if (!disabledAccountTimerRef.current) {
      disabledAccountTimerRef.current = window.setTimeout(
        completeDisabledAccountSignOut,
        DISABLED_ACCOUNT_SIGNOUT_DELAY_MS,
      )
    }

    return true
  }, [completeDisabledAccountSignOut])

  useEffect(() => {
    // If any API call says the account was disabled, force sign-out after showing the modal.
    const interceptorId = apiClient.interceptors.response.use(
      (response) => response,
      (error) => {
        if (isDisabledAccountError(error) && beginDisabledAccountSignOut()) {
          return new Promise(() => {})
        }

        return Promise.reject(error)
      },
    )

    return () => {
      apiClient.interceptors.response.eject(interceptorId)
      if (disabledAccountTimerRef.current) {
        window.clearTimeout(disabledAccountTimerRef.current)
        disabledAccountTimerRef.current = null
      }
    }
  }, [beginDisabledAccountSignOut])

  const syncCurrentUser = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY)
    if (!token) {
      setUser(null)
      return
    }

    try {
      // Refresh the user object from /auth/me so the UI stays in sync with the backend.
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
      // On first load, check whether the stored token still belongs to a valid session.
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
      // FastAPI expects OAuth form data here, not a JSON body.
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
    if (disabledAccountTimerRef.current) {
      window.clearTimeout(disabledAccountTimerRef.current)
      disabledAccountTimerRef.current = null
    }

    const refreshToken = localStorage.getItem(REFRESH_STORAGE_KEY)
    try {
      if (refreshToken) {
        await apiClient.post('/auth/logout', { refresh_token: refreshToken })
      }
    } catch {
      // Even if logout fails on the server, clear the local session.
    } finally {
      clearSession()
      queryClient.clear()
      setUser(null)
      setIsDisabledAccountModalVisible(false)
    }
  }, [queryClient])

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

  return (
    <AuthContext.Provider value={value}>
      {children}
      {isDisabledAccountModalVisible ? <DisabledAccountModal /> : null}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
