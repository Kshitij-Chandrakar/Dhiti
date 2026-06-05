import axios from 'axios'

export const TOKEN_STORAGE_KEY = 'dhiti_access_token'
export const REFRESH_STORAGE_KEY = 'dhiti_refresh_token'
export const USER_STORAGE_KEY = 'dhiti_user'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api/v1'

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
  timeout: 60000,
})

apiClient.interceptors.request.use((config) => {
  // Attach the JWT access token to every request after login.
  const token = localStorage.getItem(TOKEN_STORAGE_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})
