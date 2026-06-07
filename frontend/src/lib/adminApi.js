import { apiClient } from './apiClient'

// These helpers keep admin pages focused on UI code instead of raw axios calls.
export async function fetchAdminSummary() {
  const response = await apiClient.get('/admin/dashboard/summary')
  return response.data
}

export async function fetchRecentAdminUsers(limit = 50) {
  const response = await apiClient.get('/admin/dashboard/recent-users', {
    params: { limit },
  })
  return response.data
}

export async function fetchAdminSystemStatus() {
  const response = await apiClient.get('/admin/system/status')
  return response.data
}

export async function fetchAdminUsers() {
  const response = await apiClient.get('/admin/users')
  return response.data
}

export async function enableAdminUser(userId) {
  const response = await apiClient.patch(`/admin/users/${userId}/enable`)
  return response.data
}

export async function disableAdminUser(userId) {
  const response = await apiClient.patch(`/admin/users/${userId}/disable`)
  return response.data
}

export async function deleteAdminUser(userId) {
  const response = await apiClient.delete(`/admin/users/${userId}`)
  return response.data
}

export function formatCompactNumber(value) {
  const number = Number(value || 0)
  if (number >= 1000000) {
    return `${(number / 1000000).toFixed(number >= 10000000 ? 0 : 1)}M`
  }
  if (number >= 1000) {
    return `${(number / 1000).toFixed(number >= 10000 ? 0 : 1)}K`
  }
  return new Intl.NumberFormat('en-US').format(number)
}

export function formatFullNumber(value) {
  return new Intl.NumberFormat('en-US').format(Number(value || 0))
}

export function getUserCreatedAt(user) {
  const explicitDate = user?.created_at || user?.createdAt
  if (explicitDate) {
    return explicitDate
  }

  // If created_at is missing, estimate it from the MongoDB ObjectId timestamp.
  const objectId = user?.user_id || user?.id
  if (typeof objectId === 'string' && /^[a-fA-F0-9]{24}$/.test(objectId)) {
    const seconds = Number.parseInt(objectId.slice(0, 8), 16)
    return new Date(seconds * 1000).toISOString()
  }

  return ''
}

export function formatDate(value) {
  if (!value) {
    return 'Not available'
  }

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return 'Not available'
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

export function getInitials(email) {
  const cleanEmail = String(email || 'admin@dhiti.ai')
  const [namePart] = cleanEmail.split('@')
  const parts = namePart.split(/[._-]+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }
  return cleanEmail.slice(0, 2).toUpperCase()
}
