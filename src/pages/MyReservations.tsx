import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, Clock, MapPin, Ticket, Users } from 'lucide-react'
import { Badge, PageHeader } from '../components/ui'
import { useApp } from '../store/AppStore'
import { formatClassDate, formatDate, formatTimeRange } from '../lib/format'

export function MyReservations() {
  const { state, user } = useApp()
  if (!user) return null

  const entries = state.reservations
    .filter((r) => r.memberId === user.id)
    .map((reservation) => ({
      reservation,
      session: state.classes.find((c) => c.id === reservation.classId),
    }))
    .filter((entry): entry is { reservation: (typeof state.reservations)[number]; session: NonNullable<(typeof state.classes)[number]> } =>
      Boolean(entry.session),
    )
    .sort((a, b) =>
      `${a.session.date}T${a.session.startTime}`.localeCompare(`${b.session.date}T${b.session.startTime}`),
    )

  return (
    <div className="page">
      <PageHeader
        title="My reservations"
        description="Every class place booked on this account."
        actions={
          <Link to="/member/classes" className="btn btn--primary">
            <CalendarDays size={17} aria-hidden />
            Find a class
          </Link>
        }
      />

      {entries.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state__icon">
            <Ticket size={24} aria-hidden />
          </span>
          <h2>No reservations yet</h2>
          <p>Browse the class schedule and reserve a place while one remains.</p>
          <Link to="/member/classes" className="btn btn--primary btn--sm">
            View schedule
          </Link>
        </div>
      ) : (
        <>
          <div className="section-heading-row">
            <h2>Upcoming and booked</h2>
            <Badge tone="neutral">{entries.length} total</Badge>
          </div>
          <ul className="reservation-list">
            {entries.map(({ reservation, session }) => (
              <li key={reservation.id}>
                <Link to={`/member/classes/${session.id}`} className="reservation-row">
                  <div className="reservation-row__date">
                    <span>{formatClassDate(session.date)}</span>
                    <strong>{formatDate(session.date)}</strong>
                  </div>
                  <div className="reservation-row__main">
                    <h3>{session.name}</h3>
                    <p>
                      <Clock size={14} aria-hidden />{' '}
                      {formatTimeRange(session.startTime, session.durationMin)}
                      <span className="dot-sep" aria-hidden>·</span>
                      <MapPin size={14} aria-hidden /> {session.room}
                      <span className="dot-sep" aria-hidden>·</span>
                      <Users size={14} aria-hidden /> {session.instructor}
                    </p>
                  </div>
                  <Badge tone="success">Confirmed</Badge>
                  <ArrowRight size={18} aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      <p className="page-note">
        Cancelling a reservation is not part of this prototype. Contact the front desk if you cannot
        attend.
      </p>
    </div>
  )
}
