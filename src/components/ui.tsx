import { useId, useRef, type InputHTMLAttributes, type MouseEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import { initials } from '../lib/format'

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string
  description?: string
  actions?: ReactNode
}) {
  return (
    <header className="page-header">
      <div>
        <h1>{title}</h1>
        {description ? <p>{description}</p> : null}
      </div>
      {actions ? <div className="page-header__actions">{actions}</div> : null}
    </header>
  )
}

export function TextField({
  label,
  error,
  hint,
  id,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
  hint?: string
}) {
  const generated = useId()
  const inputId = id ?? generated
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined

  return (
    <div className={`field${error ? ' field--error' : ''}`}>
      <label htmlFor={inputId}>{label}</label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        {...props}
      />
      {error ? (
        <p className="field__message" id={`${inputId}-error`} role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="field__hint" id={`${inputId}-hint`}>
          {hint}
        </p>
      ) : null}
    </div>
  )
}

type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'accent'

export function Badge({
  tone = 'neutral',
  children,
  icon: Icon,
}: {
  tone?: BadgeTone
  children: ReactNode
  icon?: LucideIcon
}) {
  return (
    <span className={`badge badge--${tone}`}>
      {Icon ? <Icon size={13} aria-hidden /> : null}
      {children}
    </span>
  )
}

export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.34 }} aria-hidden>
      {initials(name)}
    </span>
  )
}

export function EmptyState({
  icon: Icon,
  title,
  body,
  action,
}: {
  icon: LucideIcon
  title: string
  body: string
  action?: { label: string; to: string }
}) {
  return (
    <div className="empty-state">
      <span className="empty-state__icon">
        <Icon size={24} aria-hidden />
      </span>
      <h2>{title}</h2>
      <p>{body}</p>
      {action ? (
        <Link to={action.to} className="btn btn--primary btn--sm">
          {action.label}
        </Link>
      ) : null}
    </div>
  )
}

export function StatCard({
  icon: Icon,
  label,
  value,
  meta,
  tone = 'plain',
  to,
}: {
  icon: LucideIcon
  label: string
  value: ReactNode
  meta?: ReactNode
  tone?: 'plain' | 'accent' | 'warning'
  to?: string
}) {
  const content = (
    <>
      <div className="stat__top">
        <span className="stat__icon">
          <Icon size={18} aria-hidden />
        </span>
        <span className="stat__label">{label}</span>
      </div>
      <strong className="stat__value">{value}</strong>
      {meta ? <span className="stat__meta">{meta}</span> : null}
    </>
  )
  if (to) {
    return (
      <Link to={to} className={`stat stat--${tone} stat--link spotlight-surface`}>
        {content}
      </Link>
    )
  }
  return <div className={`stat stat--${tone} spotlight-surface`}>{content}</div>
}

export function Meter({
  value,
  max,
  tone = 'accent',
  label,
}: {
  value: number
  max: number
  tone?: 'accent' | 'warning' | 'danger'
  label?: string
}) {
  const pct = max <= 0 ? 0 : Math.min(100, Math.round((value / max) * 100))
  return (
    <div
      className={`meter meter--${tone}`}
      role="meter"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-label={label ?? `${value} of ${max}`}
    >
      <span style={{ width: `${pct}%` }} />
    </div>
  )
}

export function SpotlightCard({
  children,
  className = '',
  dark = false,
}: {
  children: ReactNode
  className?: string
  dark?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)

  const handleMove = (event: MouseEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`)
    el.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`)
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      className={`spotlight-card${dark ? ' spotlight-card--dark' : ''} ${className}`.trim()}
    >
      {children}
    </div>
  )
}
