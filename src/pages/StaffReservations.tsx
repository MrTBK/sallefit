import { Link } from 'react-router-dom'
import { ArrowRight, Info, Tickets } from 'lucide-react'
import { Badge, EmptyState, PageHeader } from '../components/ui'
import { useApp } from '../store/AppStore'
import { formatClassDate, formatDate, formatTimeRange } from '../lib/format'

export function StaffReservations() {
  const { state } = useApp()

  const rows = state.reservations
    .map((reservation) => ({
      reservation,
      session: state.classes.find((c) => c.id === reservation.classId),
      member: state.users.find((u) => u.id === reservation.memberId),
    }))
    .filter(
      (row): row is { reservation: (typeof state.reservations)[number]; session: NonNullable<(typeof state.classes)[number]>; member: NonNullable<(typeof state.users)[number]> } =>
        Boolean(row.session && row.member),
    )
    .sort((a, b) =>
      `${a.session.date}T${a.session.startTime}`.localeCompare(`${b.session.date}T${b.session.startTime}`),
    )

  return (
    <div className="page">
      <PageHeader
        title="Class reservations"
        description="Member bookings across this week's studio schedule."
        actions={
          <Link to="/staff" className="btn btn--secondary">
            Back to overview
          </Link>
        }
      />

      {rows.length === 0 ? (
        <EmptyState
          icon={Tickets}
          title="No reservations yet"
          body="When members reserve a class place, it appears here with the member and session."
        />
      ) : (
        <>
          <div className="section-heading-row">
            <h2>Booked places</h2>
            <Badge tone="neutral">{rows.length} total</Badge>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Member</th>
                  <th scope="col">Class</th>
                  <th scope="col">Date and time</th>
                  <th scope="col">Room</th>
                  <th scope="col">Class fill</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ reservation, session, member }) => (
                  <tr key={reservation.id}>
                    <td>
                      <div className="member-cell">
                        <span className="member-cell__avatar" aria-hidden>
                          {member.name.slice(0, 1)}
                        </span>
                        <div>
                          <strong>{member.name}</strong>
                          <span>{member.email}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <strong>{session.name}</strong>
                      <span className="cell-sub">{session.discipline}</span>
                    </td>
                    <td>
                      {formatClassDate(session.date)}, {formatDate(session.date)}
                      <span className="cell-sub">{formatTimeRange(session.startTime, session.durationMin)}</span>
                    </td>
                    <td>{session.room}</td>
                    <td>
                      {session.booked} / {session.capacity}
                    </td>
                    <td>
                      <Badge tone="success">Confirmed</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <div className="info-block">
        <Info size={18} aria-hidden />
        <p>
          Class fill totals include both online member bookings and walk-in sign-ups logged at
          reception.
        </p>
      </div>

      <p className="page-note">
        Capacity is enforced automatically when members book or cancel spots.
      </p>
      <Link to="/staff/payments" className="text-link text-link--sm">
        Go to billing & requests <ArrowRight size={15} aria-hidden />
      </Link>
    </div>
  )
}
