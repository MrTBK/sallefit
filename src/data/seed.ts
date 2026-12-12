import type {
  AppState,
  ClassSession,
  Payment,
  Plan,
  Reservation,
  SubscriptionRequest,
  User,
} from '../types'

/** Local YYYY-MM-DD for a day offset from now. Avoids UTC date drift. */
export function dateOffset(days: number, now = new Date()): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days)
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mm}-${dd}`
}

function daysAgo(days: number, now = new Date()): string {
  return new Date(now.getTime() - days * 86_400_000).toISOString()
}

export const SAMPLE_MEMBER_EMAIL = 'member@sallefit.app'
export const SAMPLE_STAFF_EMAIL = 'staff@sallefit.app'
export const SAMPLE_PASSWORD = 'sallefit2026'

const plans: Plan[] = [
  {
    id: 'plan-basic',
    name: 'Basic',
    price: 29,
    billing: 'month',
    durationMonths: 1,
    tagline: 'Train on your own schedule.',
    benefits: ['Full gym floor access', 'Locker room and showers', 'One group class per week', 'App access'],
    available: true,
  },
  {
    id: 'plan-premium',
    name: 'Premium',
    price: 49,
    billing: 'month',
    durationMonths: 1,
    tagline: 'Everything open, every day.',
    benefits: [
      'Unlimited gym floor access',
      'Unlimited group classes',
      'Sauna and recovery room',
      'One guest pass per month',
      'Priority class booking',
    ],
    available: true,
    featured: true,
  },
  {
    id: 'plan-annual',
    name: 'Annual',
    price: 449,
    billing: 'year',
    durationMonths: 12,
    tagline: 'Two months free, paid once.',
    benefits: [
      'Everything in Premium',
      '12 months for the price of 10',
      'Two guest passes per month',
      'Free body composition check',
    ],
    available: true,
  },
]

function makeUsers(now: Date): User[] {
  return [
    {
      id: 'user-member',
      name: 'Camille Martin',
      email: SAMPLE_MEMBER_EMAIL,
      password: SAMPLE_PASSWORD,
      role: 'member',
      joinedAt: daysAgo(214, now),
      activePlanId: 'plan-premium',
    },
    {
      id: 'user-staff',
      name: 'Thomas Bernard',
      email: SAMPLE_STAFF_EMAIL,
      password: SAMPLE_PASSWORD,
      role: 'staff',
      joinedAt: daysAgo(480, now),
      activePlanId: null,
    },
    {
      id: 'user-lina',
      name: 'Lina Petit',
      email: 'lina.petit@example.com',
      password: 'example123',
      role: 'member',
      joinedAt: daysAgo(96, now),
      activePlanId: 'plan-basic',
    },
    {
      id: 'user-marco',
      name: 'Marco Rossi',
      email: 'marco.rossi@example.com',
      password: 'example123',
      role: 'member',
      joinedAt: daysAgo(402, now),
      activePlanId: 'plan-annual',
    },
    {
      id: 'user-sofia',
      name: 'Sofia Almeida',
      email: 'sofia.almeida@example.com',
      password: 'example123',
      role: 'member',
      joinedAt: daysAgo(31, now),
      activePlanId: 'plan-premium',
    },
    {
      id: 'user-nina',
      name: 'Nina Kowalski',
      email: 'nina.kowalski@example.com',
      password: 'example123',
      role: 'member',
      joinedAt: daysAgo(158, now),
      activePlanId: 'plan-basic',
    },
  ]
}

function makeClasses(now: Date): ClassSession[] {
  return [
    {
      id: 'cls-yoga-evening',
      name: 'Yoga Flow',
      discipline: 'Yoga',
      instructor: 'Amélie Rousseau',
      date: dateOffset(0, now),
      startTime: '18:30',
      durationMin: 60,
      capacity: 16,
      booked: 11,
      room: 'Studio 1',
      intensity: 'Low',
      description:
        'A steady vinyasa flow linking breath to movement. Suitable for all levels, with options to scale each pose. Mats are provided.',
    },
    {
      id: 'cls-spin-sprint',
      name: 'Spin Sprint',
      discipline: 'Spinning',
      instructor: 'Karim Haddad',
      date: dateOffset(1, now),
      startTime: '07:00',
      durationMin: 45,
      capacity: 12,
      booked: 12,
      room: 'Cycle Room',
      intensity: 'High',
      description:
        'Short intervals at threshold pace with recovery blocks. Expect a hard, music-led session. Bring a towel and water bottle.',
    },
    {
      id: 'cls-hiit-45',
      name: 'HIIT 45',
      discipline: 'HIIT',
      instructor: 'Clara Dubois',
      date: dateOffset(1, now),
      startTime: '18:00',
      durationMin: 45,
      capacity: 14,
      booked: 13,
      room: 'Studio 2',
      intensity: 'High',
      description:
        'Forty-five minutes of functional circuits: kettlebells, sled pushes and bodyweight intervals. Scaling options are always shown.',
    },
    {
      id: 'cls-pilates-core',
      name: 'Pilates Core',
      discipline: 'Pilates',
      instructor: 'Inès Laurent',
      date: dateOffset(2, now),
      startTime: '09:30',
      durationMin: 50,
      capacity: 10,
      booked: 6,
      room: 'Studio 1',
      intensity: 'Moderate',
      description:
        'Mat Pilates focused on deep core control, posture and hip stability. Small group, hands-on corrections from the instructor.',
    },
    {
      id: 'cls-yoga-morning',
      name: 'Morning Yoga',
      discipline: 'Yoga',
      instructor: 'Amélie Rousseau',
      date: dateOffset(2, now),
      startTime: '07:15',
      durationMin: 45,
      capacity: 16,
      booked: 4,
      room: 'Studio 1',
      intensity: 'Low',
      description:
        'A gentle start to the day: mobility, long holds and breathing. No experience needed, and no equipment beyond a mat.',
    },
    {
      id: 'cls-power-spin',
      name: 'Power Spin',
      discipline: 'Spinning',
      instructor: 'Karim Haddad',
      date: dateOffset(3, now),
      startTime: '18:30',
      durationMin: 50,
      capacity: 12,
      booked: 7,
      room: 'Cycle Room',
      intensity: 'High',
      description:
        'Endurance-focused ride with three sustained climbs. Power metrics are displayed, but the session works without a monitor.',
    },
    {
      id: 'cls-hiit-express',
      name: 'HIIT Express',
      discipline: 'HIIT',
      instructor: 'Clara Dubois',
      date: dateOffset(4, now),
      startTime: '12:15',
      durationMin: 30,
      capacity: 14,
      booked: 9,
      room: 'Studio 2',
      intensity: 'High',
      description:
        'A lunchtime blast: three rounds, eight stations, thirty minutes. Shower and go. Suitable for most fitness levels.',
    },
    {
      id: 'cls-pilates-evening',
      name: 'Pilates Stretch',
      discipline: 'Pilates',
      instructor: 'Inès Laurent',
      date: dateOffset(5, now),
      startTime: '19:00',
      durationMin: 50,
      capacity: 10,
      booked: 8,
      room: 'Studio 1',
      intensity: 'Moderate',
      description:
        'A slower evening class combining Pilates control with long static stretches. Ideal after a training week.',
    },
  ]
}

function makeReservations(now: Date): Reservation[] {
  return [
    {
      id: 'res-camille-yoga',
      classId: 'cls-yoga-evening',
      memberId: 'user-member',
      createdAt: daysAgo(1, now),
    },
    {
      id: 'res-lina-pilates',
      classId: 'cls-pilates-core',
      memberId: 'user-lina',
      createdAt: daysAgo(2, now),
    },
    {
      id: 'res-marco-hiit',
      classId: 'cls-hiit-45',
      memberId: 'user-marco',
      createdAt: daysAgo(1, now),
    },
  ]
}

function makePayments(now: Date): Payment[] {
  return [
    { id: 'pay-1001', memberId: 'user-member', planName: 'Premium · monthly', amount: 49, date: daysAgo(3, now), status: 'paid' },
    { id: 'pay-1002', memberId: 'user-lina', planName: 'Basic · monthly', amount: 29, date: daysAgo(5, now), status: 'pending' },
    { id: 'pay-1003', memberId: 'user-marco', planName: 'Annual · yearly', amount: 449, date: daysAgo(9, now), status: 'paid' },
    { id: 'pay-1004', memberId: 'user-sofia', planName: 'Premium · monthly', amount: 49, date: daysAgo(1, now), status: 'pending' },
    { id: 'pay-1005', memberId: 'user-nina', planName: 'Basic · monthly', amount: 29, date: daysAgo(14, now), status: 'paid' },
    { id: 'pay-1006', memberId: 'user-member', planName: 'Premium · monthly', amount: 49, date: daysAgo(33, now), status: 'paid' },
    { id: 'pay-1007', memberId: 'user-lina', planName: 'Basic · monthly', amount: 29, date: daysAgo(35, now), status: 'paid' },
  ]
}

function makeRequests(now: Date): SubscriptionRequest[] {
  return [
    {
      id: 'req-nina-premium',
      memberId: 'user-nina',
      planId: 'plan-premium',
      status: 'pending',
      requestedAt: daysAgo(1, now),
    },
    {
      id: 'req-camille-premium',
      memberId: 'user-member',
      planId: 'plan-premium',
      status: 'approved',
      requestedAt: daysAgo(40, now),
      decidedAt: daysAgo(39, now),
    },
  ]
}

export function makeSeedState(now = new Date()): AppState {
  return {
    users: makeUsers(now),
    plans,
    requests: makeRequests(now),
    classes: makeClasses(now),
    reservations: makeReservations(now),
    payments: makePayments(now),
    occupancy: {
      count: 32,
      capacity: 60,
      updatedAt: new Date(now.getTime() - 12 * 60_000).toISOString(),
      updatedBy: 'Thomas Bernard',
    },
    session: null,
    seededAt: now.toISOString(),
  }
}
