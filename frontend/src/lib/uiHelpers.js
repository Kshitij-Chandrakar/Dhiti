export function getApiErrorMessage(error, fallbackMessage) {
  const detail = error?.response?.data?.detail
  if (typeof detail === 'string' && detail.trim()) {
    return detail
  }

  if (Array.isArray(detail) && detail.length > 0) {
    return detail
      .map((item) => item?.msg)
      .filter(Boolean)
      .join(', ')
  }

  return (
    error?.response?.data?.message ||
    error?.message ||
    fallbackMessage
  )
}

export function formatRelativeTime(value) {
  if (!value) {
    return 'recently'
  }

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return 'recently'
  }

  const diffMs = date.getTime() - Date.now()
  const absMs = Math.abs(diffMs)
  if (absMs < 45_000) {
    return 'just now'
  }

  const formatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto', style: 'short' })
  const units = [
    ['year', 365 * 24 * 60 * 60 * 1000],
    ['month', 30 * 24 * 60 * 60 * 1000],
    ['week', 7 * 24 * 60 * 60 * 1000],
    ['day', 24 * 60 * 60 * 1000],
    ['hour', 60 * 60 * 1000],
    ['minute', 60 * 1000],
    ['second', 1000],
  ]

  for (const [unit, unitMs] of units) {
    if (absMs >= unitMs || unit === 'second') {
      const relativeValue = Math.round(diffMs / unitMs)
      return formatter.format(relativeValue, unit)
    }
  }

  return 'recently'
}

export function formatClockTime(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return '--:--'
  }

  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) {
    return '--'
  }

  if (bytes < 1024) {
    return `${bytes} B`
  }

  const kb = bytes / 1024
  if (kb < 1024) {
    return `${kb.toFixed(kb < 100 ? 1 : 0)} KB`
  }

  const mb = kb / 1024
  return `${mb.toFixed(mb < 10 ? 1 : 0)} MB`
}

export function truncateText(value, maxLength = 72) {
  if (!value) {
    return ''
  }

  if (value.length <= maxLength) {
    return value
  }

  return `${value.slice(0, maxLength - 3)}...`
}
