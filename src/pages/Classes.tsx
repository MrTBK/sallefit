import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, MapPin, Users } from 'lucide-react'
import { Badge, Meter, PageHeader } from '../components/ui'
import { useApp } from '../store/AppStore'
import { upcomingClasses } from '../lib/domain'
import { formatClassDate, formatDate, formatDuration } from '../lib/format'
import type { ClassSession } from '../types'

const disciplines = ['All', 'Yoga', 'Spinning', 'HIIT', 'Pilates'] as const
type DisciplineFilter = (typeof disciplines)[number]

export function Classes() {
  const { state, user } = useApp()
  const [filter, setFilter] = useState<DisciplineFilter>('All')
  if (!user) return null

  const bookedIds = new Set(
    state.reservations.filter((r) => r.memberId === user.id).map((r) => r.classId),
  )
  const upcoming = upcomingClasses(state.classes)
  const filtered = filter === 'All' ? upcoming : upcoming.filter((c) => c.discipline === filter)

  const groups = new Map<string, ClassSession[]>()
  for (const session of filtered) {
    groups.set(session.date, [...(groups.get(session.date) ?? []), session])
  }

  return (
    <div className="page">
      <PageHeader
        title="Group classes"
        description="The next seven days. Places update as members reserve."
      />

      <div className="filter-row" role="group" aria-label="Filter classes by discipline">
        {disciplines.map((discipline) => (
          <button
            key={discipline}
            className={`chip${filter === discipline ? ' is-active' : ''}`}
            onClick={() => setFilter(discipline)}
            aria-pressed={filter === discipline}
          >
            {discipline}
          </button>
        ))}
        <span className="filter-row__count">
          {filtered.length} {filtered.length === 1 ? 'session' : 'sessions'}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state__icon">
            <CalendarDays size={24} aria-hidden />
          </span>
          <h2>No classes in this discipline</h2>
          <p>Try another filter to see the rest of the week.</p>
          <button className="btn btn--secondary btn--sm" onClick={() => setFilter('All')}>
            Show all classes
          </button>
        </div>
      ) : (
        <div className="schedule">
          {[...groups.entries()].map(([date, sessions]) => (
            <section key={date} className="day-group" aria-label={formatClassDate(date)}>
              <div className="day-group__head">
                <h2>{formatClassDate(date)}</h2>
                <span>{formatDate(date)}</span>
              </div>
              <div className="class-rows">
                {sessions.map((session) => {
                  const remaining = session.capacity - session.booked
                  const isBooked = bookedIds.has(session.id)
                  const isFull = remaining <= 0
                  return (
                    <Link
                      key={session.id}
                      to={`/member/classes/${session.id}`}
                      className={`class-row${isFull ? ' class-row--full' : ''}`}
                    >
                      <div className="class-row__time">
                        <strong>{session.startTime}</strong>
                        <span>{formatDuration(session.durationMin)}</span>
                      </div>
                      <div className="class-row__main">
                        <div className="class-row__title">
                          <h3>{session.name}</h3>
                          <Badge tone="neutral">{session.discipline}</Badge>
                        </div>
                        <p>
                          <Users size={14} aria-hidden /> {session.instructor}
                          <span className="dot-sep" aria-hidden>·</span>
                          <MapPin size={14} aria-hidden /> {session.room}
                        </p>
                      </div>
                      <div className="class-row__avail">
                        {isBooked ? (
                          <Badge tone="success">Booked</Badge>
                        ) : isFull ? (
                          <>
                            <Badge tone="danger">Full</Badge>
                            <span>Booking closed</span>
                          </>
                        ) : (
                          <>
                            <span>
                              <strong>{remaining}</strong> {remaining === 1 ? 'place' : 'places'} left
                            </span>
                            <Meter
                              value={session.booked}
                              max={session.capacity}
                              tone={remaining <= 2 ? 'warning' : 'accent'}
                              label={`${session.booked} of ${session.capacity} places booked`}
                            />
                          </>
                        )}
                      </div>
                      <ArrowRight className="class-row__arrow" size={18} aria-hidden />
                    </Link>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      <p className="page-note">
        Capacity is checked again when you confirm a reservation. A full class cannot be booked.
      </p>
    </div>
  )
}
