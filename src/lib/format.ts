import type { CrowdLevel } from '../types'

const money = new Intl.NumberFormat('en-IE', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

export function formatMoney(value: number): string {
  return money.format(value)
}

/** Parses YYYY-MM-DD as a local date, not UTC midnight. */
export function parseLocalDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function formatClassDate(isoDate: string, now = new Date()): string {
  const date = parseLocalDate(isoDate)
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const diff = Math.round((date.getTime() - today.getTime()) / 86_400_000)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  return date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
}

export function formatDate(value: string, withYear = false): string {
  const date = value.length === 10 ? parseLocalDate(value) : new Date(value)
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    ...(withYear ? { year: 'numeric' } : {}),
  })
}

export function formatDateTime(value: string): string {
  const date = new Date(value)
  return `${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}, ${date.toLocaleTimeString(
    'en-GB',
    { hour: '2-digit', minute: '2-digit' },
  )}`
}

export function formatRelative(value: string, now = new Date()): string {
  const diff = now.getTime() - new Date(value).getTime()
  const mins = Math.max(0, Math.round(diff / 60_000))
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hours = Math.round(mins / 60)
  if (hours < 24) return `${hours} h ago`
  const days = Math.round(hours / 24)
  return `${days} d ago`
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m ? `${h} h ${m} min` : `${h} h`
}

export function formatTimeRange(startTime: string, durationMin: number): string {
  const [h, m] = startTime.split(':').map(Number)
  const start = new Date(2000, 0, 1, h, m)
  const end = new Date(start.getTime() + durationMin * 60_000)
  const fmt = (d: Date) => d.toTimeString().slice(0, 5)
  return `${fmt(start)} – ${fmt(end)}`
}

export const crowdCopy: Record<CrowdLevel, { label: string; note: string }> = {
  quiet: { label: 'Quiet', note: 'Plenty of space and equipment free.' },
  steady: { label: 'Steady', note: 'A normal crowd. Most equipment is available.' },
  busy: { label: 'Busy', note: 'Popular areas are filling up. Expect a short wait.' },
  full: { label: 'At capacity', note: 'The gym is at its limit. Consider a later session.' },
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}
