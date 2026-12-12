import { describe, expect, it } from 'vitest'
import { makeSeedState } from '../src/data/seed'
import {
  authenticate,
  bookClass,
  cancelReservation,
  decideSubscriptionRequest,
  filterPayments,
  markPaymentPaid,
  occupancyLevel,
  submitSubscription,
  updateOccupancy,
  validateRegistration,
} from '../src/lib/domain'

const MEMBER = 'user-member'
const STAFF = 'user-staff'

function mustFail<T extends { ok: boolean }>(result: T): Extract<T, { ok: false }> {
  expect(result.ok).toBe(false)
  return result as Extract<T, { ok: false }>
}

function mustSucceed<T extends { ok: boolean }>(result: T): Extract<T, { ok: true }> {
  expect(result.ok).toBe(true)
  return result as Extract<T, { ok: true }>
}

describe('registration', () => {
  it('rejects missing fields', () => {
    const result = validateRegistration(makeSeedState(), { name: '', email: '', password: '' })
    expect(result.ok).toBe(false)
    expect(result.errors.name).toBeTruthy()
    expect(result.errors.email).toBeTruthy()
    expect(result.errors.password).toBeTruthy()
  })

  it('rejects an invalid email', () => {
    const result = validateRegistration(makeSeedState(), {
      name: 'Ada Lovelace',
      email: 'ada@nope',
      password: 'longenough',
    })
    expect(result.ok).toBe(false)
    expect(result.errors.email).toMatch(/valid email/i)
  })

  it('rejects a short password', () => {
    const result = validateRegistration(makeSeedState(), {
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'short',
    })
    expect(result.ok).toBe(false)
    expect(result.errors.password).toMatch(/8 characters/i)
  })

  it('rejects a duplicate email regardless of case', () => {
    const result = validateRegistration(makeSeedState(), {
      name: 'Camille Again',
      email: 'MEMBER@SALLEFIT.APP',
      password: 'longenough',
    })
    expect(result.ok).toBe(false)
    expect(result.errors.email).toMatch(/already exists/i)
  })

  it('accepts a fresh signup', () => {
    const result = validateRegistration(makeSeedState(), {
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'longenough',
    })
    expect(result).toEqual({ ok: true, errors: {} })
  })
})

describe('authentication', () => {
  it('signs in the member account', () => {
    expect(authenticate(makeSeedState(), 'member@sallefit.app', 'sallefit2026')?.role).toBe('member')
  })

  it('is case-insensitive on email', () => {
    expect(authenticate(makeSeedState(), 'Staff@SalleFit.app', 'sallefit2026')?.role).toBe('staff')
  })

  it('rejects a wrong password', () => {
    expect(authenticate(makeSeedState(), 'member@sallefit.app', 'nope')).toBeNull()
  })
})

describe('class booking', () => {
  it('confirms a booking when places remain', () => {
    const state = makeSeedState()
    const open = state.classes.find(
      (c) => c.booked < c.capacity && !state.reservations.some((r) => r.classId === c.id && r.memberId === MEMBER),
    )!
    const result = bookClass(state, open.id, MEMBER)
    const success = mustSucceed(result)
    const updated = success.state.classes.find((c) => c.id === open.id)!
    expect(updated.booked).toBe(open.booked + 1)
    expect(success.state.reservations.some((r) => r.classId === open.id && r.memberId === MEMBER)).toBe(true)
  })

  it('rejects a booking when the class is full and leaves state untouched', () => {
    const state = makeSeedState()
    const full = state.classes.find((c) => c.booked >= c.capacity)!
    const result = mustFail(bookClass(state, full.id, MEMBER))
    expect(result.error).toBe('full')
    expect(result.state).toBe(state)
  })

  it('rejects a duplicate booking', () => {
    const state = makeSeedState()
    const existing = state.reservations[0]
    const result = mustFail(bookClass(state, existing.classId, existing.memberId))
    expect(result.error).toBe('already-booked')
  })

  it('allows the last remaining place', () => {
    const state = makeSeedState()
    const almost = state.classes.find((c) => c.capacity - c.booked === 1 && !state.reservations.some((r) => r.classId === c.id && r.memberId === MEMBER))!
    const result = mustSucceed(bookClass(state, almost.id, MEMBER))
    expect(result.state.classes.find((c) => c.id === almost.id)!.booked).toBe(almost.capacity)
  })

  it('cancels an existing reservation and frees the class spot', () => {
    const state = makeSeedState()
    const existing = state.reservations.find((r) => r.memberId === MEMBER)!
    const beforeBooked = state.classes.find((c) => c.id === existing.classId)!.booked
    const result = mustSucceed(cancelReservation(state, existing.id, MEMBER))
    expect(result.state.reservations.some((r) => r.id === existing.id)).toBe(false)
    expect(result.state.classes.find((c) => c.id === existing.classId)!.booked).toBe(beforeBooked - 1)
  })

  it('rejects cancelling another member reservation', () => {
    const state = makeSeedState()
    const other = state.reservations.find((r) => r.memberId !== MEMBER)!
    const result = mustFail(cancelReservation(state, other.id, MEMBER))
    expect(result.state).toBe(state)
  })
})

describe('subscription requests', () => {
  it('stores the member, plan and pending status', () => {
    const state = makeSeedState()
    const result = mustSucceed(submitSubscription(state, MEMBER, 'plan-basic'))
    expect(result.state.requests.some((r) => r.memberId === MEMBER && r.planId === 'plan-basic' && r.status === 'pending')).toBe(true)
  })

  it('rejects a second pending request', () => {
    const state = makeSeedState()
    const first = mustSucceed(submitSubscription(state, MEMBER, 'plan-basic'))
    const second = mustFail(submitSubscription(first.state, MEMBER, 'plan-annual'))
    expect(second.error).toMatch(/pending/i)
  })

  it('rejects an unavailable plan', () => {
    const state = makeSeedState()
    const result = submitSubscription(state, MEMBER, 'plan-ghost')
    expect(mustFail(result).error).toBeTruthy()
  })

  it('approves a pending request, activates plan, and logs a pending payment', () => {
    const state = makeSeedState()
    const pending = mustSucceed(submitSubscription(state, MEMBER, 'plan-basic'))
    const decidedAt = new Date('2026-12-10T10:00:00Z')
    const approved = mustSucceed(decideSubscriptionRequest(pending.state, pending.request.id, 'approved', decidedAt))
    const req = approved.state.requests.find((r) => r.id === pending.request.id)!
    expect(req.status).toBe('approved')
    expect(req.decidedAt).toBe('2026-12-10T10:00:00.000Z')
    expect(approved.state.users.find((u) => u.id === MEMBER)!.activePlanId).toBe('plan-basic')
    expect(approved.state.payments[0]).toMatchObject({
      memberId: MEMBER,
      amount: 29,
      status: 'pending',
    })
  })

  it('rejects a pending request without changing activePlanId', () => {
    const state = makeSeedState()
    const pending = mustSucceed(submitSubscription(state, MEMBER, 'plan-basic'))
    const rejected = mustSucceed(decideSubscriptionRequest(pending.state, pending.request.id, 'rejected'))
    expect(rejected.state.requests.find((r) => r.id === pending.request.id)!.status).toBe('rejected')
    expect(rejected.state.users.find((u) => u.id === MEMBER)!.activePlanId).toBe('plan-premium')
    expect(rejected.state.payments).toHaveLength(state.payments.length)
  })
})

describe('occupancy', () => {
  it('accepts a valid headcount and records a timestamp and author', () => {
    const state = makeSeedState()
    const result = mustSucceed(updateOccupancy(state, '41', 'Thomas Bernard', new Date('2026-12-05T12:00:00Z')))
    expect(result.state.occupancy.count).toBe(41)
    expect(result.state.occupancy.updatedBy).toBe('Thomas Bernard')
    expect(result.state.occupancy.updatedAt).toBe('2026-12-05T12:00:00.000Z')
  })

  it('rejects non-numeric input', () => {
    const result = mustFail(updateOccupancy(makeSeedState(), 'many', 'Thomas Bernard'))
    expect(result.error).toMatch(/whole number/i)
  })

  it('rejects numbers above capacity', () => {
    const state = makeSeedState()
    const result = mustFail(updateOccupancy(state, String(state.occupancy.capacity + 1), 'Thomas Bernard'))
    expect(result.error).toMatch(/between/i)
  })

  it('rejects negative numbers and decimals', () => {
    const state = makeSeedState()
    expect(updateOccupancy(state, '-1', 'Thomas').ok).toBe(false)
    expect(updateOccupancy(state, '12.5', 'Thomas').ok).toBe(false)
  })

  it('derives a crowd level from the headcount', () => {
    expect(occupancyLevel(10, 60)).toBe('quiet')
    expect(occupancyLevel(30, 60)).toBe('steady')
    expect(occupancyLevel(50, 60)).toBe('busy')
    expect(occupancyLevel(60, 60)).toBe('full')
  })
})

describe('payment filtering', () => {
  const state = makeSeedState()
  it('returns every payment for all', () => {
    expect(filterPayments(state.payments, 'all')).toHaveLength(state.payments.length)
  })
  it('returns only pending payments', () => {
    expect(filterPayments(state.payments, 'pending').every((p) => p.status === 'pending')).toBe(true)
  })
  it('returns only paid payments', () => {
    expect(filterPayments(state.payments, 'paid').every((p) => p.status === 'paid')).toBe(true)
  })
  it('marks a pending payment as paid', () => {
    const pending = state.payments.find((p) => p.status === 'pending')!
    const result = mustSucceed(markPaymentPaid(state, pending.id))
    expect(result.state.payments.find((p) => p.id === pending.id)!.status).toBe('paid')
  })
  it('rejects marking an already paid payment', () => {
    const paid = state.payments.find((p) => p.status === 'paid')!
    const result = mustFail(markPaymentPaid(state, paid.id))
    expect(result.state).toBe(state)
  })
})

describe('seed integrity', () => {
  const state = makeSeedState()
  it('has member and staff accounts and an active membership for the seeded member', () => {
    expect(authenticate(state, 'member@sallefit.app', 'sallefit2026')?.role).toBe('member')
    expect(authenticate(state, 'staff@sallefit.app', 'sallefit2026')?.role).toBe('staff')
    expect(state.users.find((u) => u.id === MEMBER)?.activePlanId).toBeTruthy()
  })
  it('has a full class and a class with room', () => {
    expect(state.classes.some((c) => c.booked >= c.capacity)).toBe(true)
    expect(state.classes.some((c) => c.booked < c.capacity)).toBe(true)
  })
  it('starts with pending and paid payments', () => {
    expect(state.payments.some((p) => p.status === 'pending')).toBe(true)
    expect(state.payments.some((p) => p.status === 'paid')).toBe(true)
  })
  it('ships a valid occupancy snapshot', () => {
    expect(state.occupancy.count).toBeGreaterThanOrEqual(0)
    expect(state.occupancy.count).toBeLessThanOrEqual(state.occupancy.capacity)
    expect(state.occupancy.updatedAt).toBeTruthy()
  })
  it('staff id is stable', () => {
    expect(state.users.find((u) => u.id === STAFF)?.role).toBe('staff')
  })
})
