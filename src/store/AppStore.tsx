import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  authenticate,
  bookClass,
  cancelReservation,
  decideSubscriptionRequest,
  markPaymentPaid,
  submitSubscription,
  updateOccupancy,
  validateRegistration,
  type BookingError,
  type RegistrationErrors,
  type RegistrationInput,
} from '../lib/domain'
import { makeSeedState } from '../data/seed'
import type { AppState, User } from '../types'

const STORAGE_KEY = 'sallefit.state.v3'

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState>
      if (
        Array.isArray(parsed.users) &&
        parsed.users.length > 0 &&
        Array.isArray(parsed.plans) &&
        Array.isArray(parsed.classes) &&
        parsed.occupancy &&
        typeof parsed.occupancy.count === 'number'
      ) {
        return parsed as AppState
      }
    }
  } catch {
    // Corrupt storage falls back to initial club seed.
  }
  return makeSeedState()
}

export type RegisterResult = { ok: true; user: User } | { ok: false; errors: RegistrationErrors }
export type LoginResult = { ok: true; user: User } | { ok: false; error: string }

export interface AppActions {
  register: (input: RegistrationInput) => RegisterResult
  login: (email: string, password: string) => LoginResult
  logout: () => void
  restoreSeed: () => void
  requestSubscription: (planId: string) => { ok: true } | { ok: false; error: string }
  decideRequest: (requestId: string, decision: 'approved' | 'rejected') => { ok: true } | { ok: false; error: string }
  markPaid: (paymentId: string) => { ok: true } | { ok: false; error: string }
  reserve: (classId: string) => { ok: true } | { ok: false; error: BookingError; message: string }
  cancelBooking: (reservationId: string) => { ok: true } | { ok: false; error: string }
  saveOccupancy: (rawCount: string) => { ok: true } | { ok: false; error: string }
}

interface AppContextValue {
  state: AppState
  user: User | null
  actions: AppActions
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadState)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Storage can be unavailable in private mode; state remains in memory.
    }
  }, [state])

  const user = useMemo(
    () => state.users.find((u) => u.id === state.session?.userId) ?? null,
    [state.users, state.session],
  )

  const actions = useMemo<AppActions>(() => {
    return {
      register(input) {
        const result = validateRegistration(state, input)
        if (!result.ok) return { ok: false, errors: result.errors }

        const newUser: User = {
          id: `user-${Date.now()}`,
          name: input.name.trim(),
          email: input.email.trim().toLowerCase(),
          password: input.password,
          role: 'member',
          joinedAt: new Date().toISOString(),
          activePlanId: null,
        }
        setState((prev) => ({
          ...prev,
          users: [...prev.users, newUser],
          session: { userId: newUser.id },
        }))
        return { ok: true, user: newUser }
      },

      login(email, password) {
        const found = authenticate(state, email, password)
        if (!found) return { ok: false, error: 'Email or password is incorrect.' }
        setState((prev) => ({ ...prev, session: { userId: found.id } }))
        return { ok: true, user: found }
      },

      logout() {
        setState((prev) => ({ ...prev, session: null }))
      },

      restoreSeed() {
        localStorage.removeItem(STORAGE_KEY)
        setState(makeSeedState())
      },

      requestSubscription(planId) {
        if (!user) return { ok: false, error: 'Sign in to request a plan.' }
        const result = submitSubscription(state, user.id, planId)
        if (!result.ok) return result
        setState(result.state)
        return { ok: true }
      },

      decideRequest(requestId, decision) {
        if (!user || user.role !== 'staff') {
          return { ok: false, error: 'Only staff can review subscription requests.' }
        }
        const result = decideSubscriptionRequest(state, requestId, decision)
        if (!result.ok) return { ok: false, error: result.error }
        setState(result.state)
        return { ok: true }
      },

      markPaid(paymentId) {
        if (!user || user.role !== 'staff') {
          return { ok: false, error: 'Only staff can update payment records.' }
        }
        const result = markPaymentPaid(state, paymentId)
        if (!result.ok) return { ok: false, error: result.error }
        setState(result.state)
        return { ok: true }
      },

      reserve(classId) {
        if (!user) {
          return { ok: false, error: 'not-member', message: 'Sign in to reserve a class.' }
        }
        const result = bookClass(state, classId, user.id)
        if (!result.ok) return result
        setState(result.state)
        return { ok: true }
      },

      cancelBooking(reservationId) {
        if (!user || user.role !== 'member') {
          return { ok: false, error: 'Sign in as a member to cancel a reservation.' }
        }
        const result = cancelReservation(state, reservationId, user.id)
        if (!result.ok) return { ok: false, error: result.error }
        setState(result.state)
        return { ok: true }
      },

      saveOccupancy(rawCount) {
        if (!user || user.role !== 'staff') {
          return { ok: false, error: 'Only staff can update occupancy.' }
        }
        const result = updateOccupancy(state, rawCount, user.name)
        if (!result.ok) return result
        setState(result.state)
        return { ok: true }
      },
    }
  }, [state, user])

  return <AppContext.Provider value={{ state, user, actions }}>{children}</AppContext.Provider>
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppStoreProvider')
  return ctx
}
