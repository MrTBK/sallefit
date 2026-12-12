import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Clock,
  MapPin,
  Ticket,
  Users,
  XCircle,
} from 'lucide-react'
import { Badge, Meter, PageHeader } from '../components/ui'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { useApp } from '../store/AppStore'
import { useToast } from '../components/Toast'
import {
  formatClassDate,
  formatDate,
  formatDuration,
  formatTimeRange,
} from '../lib/format'

export function ClassDetail() {
  const { state, user, actions } = useApp()
  const { push } = useToast()
  const { classId } = useParams()
  const [submitting, setSubmitting] = useState(false)
  const [confirmCancel, setConfirmCancel] = useState(false)

  if (!user) return null
  const session = state.classes.find((c) => c.id === classId)

  if (!session) {
    return (
      <div className="page">
        <PageHeader title="Class not found" description="This class is no longer on the schedule." />
        <Link to="/member/classes" className="btn btn--primary">
          Back to classes
        </Link>
      </div>
    )
  }

  const reservation = state.reservations.find(
    (r) => r.classId === session.id && r.memberId === user.id,
  )
  const isBooked = Boolean(reservation)
  const remaining = Math.max(0, session.capacity - session.booked)
  const isFull = remaining === 0

  const reserve = () => {
    if (isBooked || isFull || submitting) return
    setSubmitting(true)
    window.setTimeout(() => {
      const result = actions.reserve(session.id)
      setSubmitting(false)
      if (!result.ok) {
        push('error', 'Booking not confirmed', result.message)
        return
      }
      push('success', 'Place reserved.', `${session.name}, ${formatClassDate(session.date)} at ${session.startTime}.`)
    }, 260)
  }

  const cancel = () => {
    if (!reservation) return
    const result = actions.cancelBooking(reservation.id)
    setConfirmCancel(false)
    if (!result.ok) {
      push('error', 'Could not cancel booking', result.error)
      return
    }
    push('info', 'Reservation cancelled.', `Your place in ${session.name} has been released.`)
  }

  return (
    <div className="page">
      <Link to="/member/classes" className="back-link">
        <ArrowLeft size={16} aria-hidden />
        All classes
      </Link>

      <div className="class-detail__head">
        <Badge tone="accent">{session.discipline}</Badge>
        <PageHeader title={session.name} description={session.description} />
        <div className="class-meta">
          <span>
            <CalendarDays size={16} aria-hidden /> {formatClassDate(session.date)}, {formatDate(session.date)}
          </span>
          <span>
            <Clock size={16} aria-hidden /> {formatTimeRange(session.startTime, session.durationMin)}
          </span>
          <span>
            <MapPin size={16} aria-hidden /> {session.room}
          </span>
          <span>
            <Users size={16} aria-hidden /> {session.instructor}
          </span>
        </div>
      </div>

      <div className="class-detail">
        <div className="class-detail__main">
          <section className="panel">
            <h2>About this session</h2>
            <p>{session.description}</p>
            <dl className="detail-facts">
              <div>
                <dt>Duration</dt>
                <dd>{formatDuration(session.durationMin)}</dd>
              </div>
              <div>
                <dt>Intensity</dt>
                <dd>{session.intensity}</dd>
              </div>
              <div>
                <dt>Instructor</dt>
                <dd>{session.instructor}</dd>
              </div>
              <div>
                <dt>Room</dt>
                <dd>{session.room}</dd>
              </div>
            </dl>
          </section>

          <section className="panel capacity-panel">
            <div className="panel-head">
              <h2>Capacity</h2>
              <Badge tone={isFull ? 'danger' : remaining <= 2 ? 'warning' : 'success'}>
                {isFull ? 'Full' : `${remaining} ${remaining === 1 ? 'place' : 'places'} left`}
              </Badge>
            </div>
            <div className="capacity-numbers">
              <strong>{session.booked}</strong>
              <span>of {session.capacity} places booked</span>
            </div>
            <Meter
              value={session.booked}
              max={session.capacity}
              tone={isFull ? 'danger' : remaining <= 2 ? 'warning' : 'accent'}
              label={`${session.booked} of ${session.capacity} places booked`}
            />
            <p className="capacity-panel__note">
              Spots are held per member and released immediately if someone cancels.
            </p>
          </section>
        </div>

        <aside className="panel booking-panel">
          <h2>Your place</h2>
          <div className="booking-panel__summary">
            <span>{formatClassDate(session.date)}</span>
            <strong>{session.startTime}</strong>
            <p>{formatDuration(session.durationMin)} · {session.room}</p>
          </div>

          {isBooked ? (
            <div className="booking-state booking-state--success">
              <Badge tone="success" icon={Check}>
                You are booked
              </Badge>
              <p>Your place is confirmed. It appears in My reservations.</p>
              <Link to="/member/reservations" className="btn btn--secondary btn--block">
                <Ticket size={17} aria-hidden />
                View my reservations
              </Link>
              <button
                type="button"
                className="btn btn--ghost btn--block"
                onClick={() => setConfirmCancel(true)}
              >
                <XCircle size={16} aria-hidden />
                Cancel reservation
              </button>
            </div>
          ) : isFull ? (
            <div className="booking-state booking-state--closed">
              <Badge tone="danger" icon={XCircle}>
                Class full
              </Badge>
              <p>All {session.capacity} places are taken. Booking is disabled for this session.</p>
              <Link to="/member/classes" className="btn btn--secondary btn--block">
                Find another class
              </Link>
            </div>
          ) : (
            <div className="booking-state">
              <p className="booking-state__remaining">
                <strong>{remaining}</strong> {remaining === 1 ? 'place remains' : 'places remain'} of{' '}
                {session.capacity}
              </p>
              <button
                className="btn btn--primary btn--block btn--lg"
                onClick={reserve}
                disabled={submitting}
              >
                {submitting ? 'Reserving…' : 'Reserve a place'}
              </button>
              <p className="booking-state__fineprint">
                One place per member. You can cancel anytime from My reservations.
              </p>
            </div>
          )}
        </aside>
      </div>

      <ConfirmDialog
        open={confirmCancel}
        title="Cancel this reservation?"
        body={`Release your spot in ${session.name} (${formatClassDate(session.date)} at ${session.startTime})?`}
        confirmLabel="Cancel reservation"
        onConfirm={cancel}
        onCancel={() => setConfirmCancel(false)}
      />
    </div>
  )
}
