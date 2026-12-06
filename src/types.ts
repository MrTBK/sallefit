export type Role = 'member' | 'staff'

export interface User {
  id: string
  name: string
  email: string
  password: string
  role: Role
  joinedAt: string
  activePlanId: string | null
}

export interface Plan {
  id: string
  name: string
  price: number
  billing: 'month' | 'year'
  durationMonths: number
  tagline: string
  benefits: string[]
  available: boolean
  featured?: boolean
}

export type RequestStatus = 'pending' | 'approved' | 'rejected'

export interface SubscriptionRequest {
  id: string
  memberId: string
  planId: string
  status: RequestStatus
  requestedAt: string
  decidedAt?: string
}

export type ClassIntensity = 'Low' | 'Moderate' | 'High'

export interface ClassSession {
  id: string
  name: string
  discipline: 'Yoga' | 'Spinning' | 'HIIT' | 'Pilates'
  instructor: string
  date: string
  startTime: string
  durationMin: number
  capacity: number
  booked: number
  room: string
  intensity: ClassIntensity
  description: string
}

export interface Reservation {
  id: string
  classId: string
  memberId: string
  createdAt: string
}

export type PaymentStatus = 'paid' | 'pending'

export interface Payment {
  id: string
  memberId: string
  planName: string
  amount: number
  date: string
  status: PaymentStatus
}

export interface Occupancy {
  count: number
  capacity: number
  updatedAt: string
  updatedBy: string
}

export interface Session {
  userId: string
}

export interface AppState {
  users: User[]
  plans: Plan[]
  requests: SubscriptionRequest[]
  classes: ClassSession[]
  reservations: Reservation[]
  payments: Payment[]
  occupancy: Occupancy
  session: Session | null
  seededAt: string
}

export type PaymentFilter = 'all' | 'pending' | 'paid'

export type CrowdLevel = 'quiet' | 'steady' | 'busy' | 'full'
