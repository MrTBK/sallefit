import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, Clock, MapPin, Ticket, Users, XCircle } from 'lucide-react'
import { Badge, PageHeader } from '../components/ui'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { useApp } from '../store/AppStore'
import { useToast } from '../components/Toast'
import { formatClassDate, formatDate, formatTimeRange } from '../lib/format'

export function MyReservations() {
  const { state, user, actions } = useApp()
  const { push } = useToast()
  const [cancellingId, setCancellingId] = useState<string | null>(null)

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

  const targetEntry = cancellingId ? entries.find((e) => e.reservation.id === cancellingId) : null

  const handleConfirmCancel = () => {
    if (!targetEntry) return
    const result = actions.cancelBooking(targetEntry.reservation.id)
    setCancellingId(null)
    if (!result.ok) {
      push('error', 'Could not cancel reservation', result.error)
      return
    }
    push(
      'info',
      'Reservation cancelled.',
      `Your spot in ${targetEntry.session.name} is now open for another member.`,
    )
  }

  return (
    <div className="page">
      <PageHeader
        title="My reservations"
        description="Upcoming studio sessions booked on your account."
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
              <li key={reservation.id} className="reservation-row-wrap">
                <Link to={`/member/classes/${session.id}`} className="reservation-row-link">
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
                </Link>
                <div className="reservation-row__actions">
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => setCancellingId(reservation.id)}
                  >
                    <XCircle size={15} aria-hidden />
                    Cancel
                  </button>
                  <Link
                    to={`/member/classes/${session.id}`}
                    className="icon-btn"
                    aria-label={`View ${session.name} details`}
                  >
                    <ArrowRight size={17} aria-hidden />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <p className="page-note">
        Free up your spot anytime if your plans change so another member can join the class.
      </p>

      <ConfirmDialog
        open={Boolean(targetEntry)}
        title="Cancel this reservation?"
        body={
          targetEntry
            ? `You are cancelling your spot in ${targetEntry.session.name} (${formatClassDate(targetEntry.session.date)} at ${targetEntry.session.startTime}).`
            : ''
        }
        confirmLabel="Cancel reservation"
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancellingId(null)}
      />
    </div>
  )
}
