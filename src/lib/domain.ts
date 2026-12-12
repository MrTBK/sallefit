import type {
  AppState,
  ClassSession,
  CrowdLevel,
  Payment,
  PaymentFilter,
  Plan,
  Role,
  SubscriptionRequest,
  User,
} from '../types'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export interface RegistrationInput {
  name: string
  email: string
  password: string
}

export type RegistrationField = keyof RegistrationInput
export type RegistrationErrors = Partial<Record<RegistrationField, string>>

export type Result<T> =
  | ({ ok: true } & T)
  | { ok: false; error: string }

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

export function validateRegistration(
  state: AppState,
  input: RegistrationInput,
): { ok: boolean; errors: RegistrationErrors } {
  const errors: RegistrationErrors = {}
  const name = input.name.trim()
  const email = normalizeEmail(input.email)
  const password = input.password

  if (!name) errors.name = 'Enter your full name.'
  else if (name.length < 2) errors.name = 'Use at least 2 characters.'

  if (!email) errors.email = 'Enter your email address.'
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'Enter a valid email address.'
  else if (state.users.some((u) => normalizeEmail(u.email) === email)) {
    errors.email = 'An account with this email already exists.'
  }

  if (!password) errors.password = 'Choose a password.'
  else if (password.length < 8) errors.password = 'Use at least 8 characters.'

  return { ok: Object.keys(errors).length === 0, errors }
}

export function authenticate(state: AppState, email: string, password: string): User | null {
  const normalized = normalizeEmail(email)
  return (
    state.users.find((u) => normalizeEmail(u.email) === normalized && u.password === password) ?? null
  )
}

export function submitSubscription(
  state: AppState,
  memberId: string,
  planId: string,
  now = new Date(),
): { ok: true; state: AppState; request: SubscriptionRequest } | { ok: false; error: string } {
  const member = state.users.find((u) => u.id === memberId)
  if (!member) return { ok: false, error: 'Member account not found.' }

  const plan = state.plans.find((p) => p.id === planId)
  if (!plan || !plan.available) return { ok: false, error: 'That plan is not available.' }

  if (member.activePlanId === plan.id) {
    return { ok: false, error: `You are already on the ${plan.name} plan.` }
  }

  const pending = state.requests.find((r) => r.memberId === memberId && r.status === 'pending')
  if (pending) {
    return { ok: false, error: 'You already have a subscription request pending review.' }
  }

  const request: SubscriptionRequest = {
    id: `req-${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
    memberId,
    planId,
    status: 'pending',
    requestedAt: now.toISOString(),
  }

  return {
    ok: true,
    request,
    state: { ...state, requests: [request, ...state.requests] },
  }
}

export type BookingError = 'not-found' | 'not-member' | 'already-booked' | 'full'

export function bookClass(
  state: AppState,
  classId: string,
  memberId: string,
  now = new Date(),
): { ok: true; state: AppState } | { ok: false; error: BookingError; message: string; state: AppState } {
  const session = state.classes.find((c) => c.id === classId)
  if (!session) {
    return { ok: false, error: 'not-found', message: 'That class does not exist.', state }
  }

  const member = state.users.find((u) => u.id === memberId)
  if (!member || member.role !== 'member') {
    return { ok: false, error: 'not-member', message: 'Only members can reserve a class.', state }
  }

  if (state.reservations.some((r) => r.classId === classId && r.memberId === memberId)) {
    return {
      ok: false,
      error: 'already-booked',
      message: 'You already have a place in this class.',
      state,
    }
  }

  if (session.booked >= session.capacity) {
    return {
      ok: false,
      error: 'full',
      message: 'This class is full. No places remain.',
      state,
    }
  }

  return {
    ok: true,
    state: {
      ...state,
      classes: state.classes.map((c) =>
        c.id === classId ? { ...c, booked: c.booked + 1 } : c,
      ),
      reservations: [
        {
          id: `res-${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
          classId,
          memberId,
          createdAt: now.toISOString(),
        },
        ...state.reservations,
      ],
    },
  }
}

export function cancelReservation(
  state: AppState,
  reservationId: string,
  memberId: string,
): { ok: true; state: AppState } | { ok: false; error: string; state: AppState } {
  const existing = state.reservations.find(
    (r) => r.id === reservationId && r.memberId === memberId,
  )
  if (!existing) {
    return { ok: false, error: 'Reservation not found.', state }
  }

  return {
    ok: true,
    state: {
      ...state,
      reservations: state.reservations.filter((r) => r.id !== reservationId),
      classes: state.classes.map((c) =>
        c.id === existing.classId ? { ...c, booked: Math.max(0, c.booked - 1) } : c,
      ),
    },
  }
}

export function decideSubscriptionRequest(
  state: AppState,
  requestId: string,
  decision: 'approved' | 'rejected',
  now = new Date(),
): { ok: true; state: AppState } | { ok: false; error: string; state: AppState } {
  const target = state.requests.find((r) => r.id === requestId)
  if (!target) {
    return { ok: false, error: 'Subscription request not found.', state }
  }
  if (target.status !== 'pending') {
    return { ok: false, error: 'This request has already been reviewed.', state }
  }

  const plan = state.plans.find((p) => p.id === target.planId)
  if (decision === 'approved' && !plan) {
    return { ok: false, error: 'Selected plan is no longer available.', state }
  }

  const decidedAt = now.toISOString()
  const nextRequests = state.requests.map((r) =>
    r.id === requestId ? { ...r, status: decision, decidedAt } : r,
  )

  if (decision === 'rejected') {
    return { ok: true, state: { ...state, requests: nextRequests } }
  }

  const approvedPlan = plan!
  const billingLabel = approvedPlan.billing === 'year' ? 'yearly' : 'monthly'
  const newPayment: Payment = {
    id: `pay-${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
    memberId: target.memberId,
    planName: `${approvedPlan.name} · ${billingLabel}`,
    amount: approvedPlan.price,
    date: decidedAt,
    status: 'pending',
  }

  return {
    ok: true,
    state: {
      ...state,
      requests: nextRequests,
      users: state.users.map((u) =>
        u.id === target.memberId ? { ...u, activePlanId: approvedPlan.id } : u,
      ),
      payments: [newPayment, ...state.payments],
    },
  }
}

export function markPaymentPaid(
  state: AppState,
  paymentId: string,
): { ok: true; state: AppState } | { ok: false; error: string; state: AppState } {
  const existing = state.payments.find((p) => p.id === paymentId)
  if (!existing) {
    return { ok: false, error: 'Payment record not found.', state }
  }
  if (existing.status === 'paid') {
    return { ok: false, error: 'Payment is already marked as paid.', state }
  }

  return {
    ok: true,
    state: {
      ...state,
      payments: state.payments.map((p) =>
        p.id === paymentId ? { ...p, status: 'paid' } : p,
      ),
    },
  }
}

export function updateOccupancy(
  state: AppState,
  rawCount: string,
  staffName: string,
  now = new Date(),
): { ok: true; state: AppState } | { ok: false; error: string } {
  const raw = rawCount.trim()
  if (!raw) return { ok: false, error: 'Enter the current headcount.' }
  if (!/^\d+$/.test(raw)) return { ok: false, error: 'Enter a whole number of people.' }

  const count = Number(raw)
  if (count < 0 || count > state.occupancy.capacity) {
    return {
      ok: false,
      error: `Enter a number between 0 and ${state.occupancy.capacity}.`,
    }
  }

  return {
    ok: true,
    state: {
      ...state,
      occupancy: {
        ...state.occupancy,
        count,
        updatedAt: now.toISOString(),
        updatedBy: staffName,
      },
    },
  }
}

export function filterPayments(payments: Payment[], filter: PaymentFilter): Payment[] {
  if (filter === 'all') return payments
  return payments.filter((p) => p.status === filter)
}

export function occupancyLevel(count: number, capacity: number): CrowdLevel {
  const ratio = capacity <= 0 ? 0 : count / capacity
  if (ratio >= 0.95) return 'full'
  if (ratio >= 0.7) return 'busy'
  if (ratio >= 0.4) return 'steady'
  return 'quiet'
}

export function availablePlans(plans: Plan[]): Plan[] {
  return plans.filter((p) => p.available)
}

export function roleHome(role: Role): string {
  return role === 'staff' ? '/staff' : '/member'
}

export function totalUnpaid(payments: Payment[]): number {
  return payments
    .filter((p) => p.status === 'pending')
    .reduce((sum, p) => sum + p.amount, 0)
}

export function upcomingClasses(classes: ClassSession[], now = new Date()): ClassSession[] {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  return [...classes]
    .filter((c) => new Date(`${c.date}T${c.startTime}:00`).getTime() >= today)
    .sort((a, b) => `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`))
}
