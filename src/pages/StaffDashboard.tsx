import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  ClipboardList,
  Clock,
  Gauge,
  Ticket,
  Users,
  Wallet,
} from 'lucide-react'
import { Badge, Meter, PageHeader, StatCard } from '../components/ui'
import { useApp } from '../store/AppStore'
import { totalUnpaid } from '../lib/domain'
import { crowdCopy, formatMoney, formatRelative } from '../lib/format'

export function StaffDashboard() {
  const { state } = useApp()
  const pending = state.payments.filter((p) => p.status === 'pending')
  const activeMembers = state.users.filter((u) => u.role === 'member' && u.activePlanId)
  const today = new Date()
  const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
    today.getDate(),
  ).padStart(2, '0')}`
  const todayClasses = state.classes.filter((c) => c.date === todayIso)
  const appReservations = state.reservations.length
  const level =
    state.occupancy.count / state.occupancy.capacity >= 0.95
      ? 'full'
      : state.occupancy.count / state.occupancy.capacity >= 0.7
        ? 'busy'
        : state.occupancy.count / state.occupancy.capacity >= 0.4
          ? 'steady'
          : 'quiet'

  return (
    <div className="page">
      <PageHeader
        title="Staff overview"
        description="What needs attention before the next shift starts."
        actions={
          <>
            <Link to="/staff/payments" className="btn btn--secondary">
              Review payments
            </Link>
            <Link to="/staff/occupancy" className="btn btn--primary">
              <Gauge size={17} aria-hidden />
              Update occupancy
            </Link>
          </>
        }
      />

      <div className="stat-grid">
        <StatCard
          icon={Users}
          label="In the gym"
          value={`${state.occupancy.count} / ${state.occupancy.capacity}`}
          meta={`Updated ${formatRelative(state.occupancy.updatedAt)}`}
          tone="accent"
          to="/staff/occupancy"
        />
        <StatCard
          icon={Wallet}
          label="Pending payments"
          value={pending.length}
          meta={`${formatMoney(totalUnpaid(state.payments))} outstanding`}
          tone={pending.length > 0 ? 'warning' : 'plain'}
          to="/staff/payments"
        />
        <StatCard
          icon={Users}
          label="Members"
          value={state.users.filter((u) => u.role === 'member').length}
          meta={`${activeMembers.length} with an active plan`}
        />
        <StatCard
          icon={CalendarDays}
          label="App reservations"
          value={appReservations}
          meta="Across all upcoming classes"
          to="/staff/reservations"
        />
      </div>

      <div className="staff-dash">
        <section className="panel pending-panel">
          <div className="panel-head">
            <h2>Payments needing attention</h2>
            <Link to="/staff/payments" className="panel-head__link">
              All payments <ArrowRight size={15} aria-hidden />
            </Link>
          </div>

          {pending.length === 0 ? (
            <p className="muted-copy">No pending payments. Every recorded payment is marked paid.</p>
          ) : (
            <ul className="pending-list">
              {pending.map((payment) => {
                const member = state.users.find((u) => u.id === payment.memberId)
                return (
                  <li key={payment.id}>
                    <span className="pending-list__avatar" aria-hidden>
                      {member?.name.slice(0, 1) ?? '?'}
                    </span>
                    <div>
                      <strong>{member?.name ?? 'Unknown member'}</strong>
                      <span>{payment.planName}</span>
                    </div>
                    <span className="pending-list__amount">{formatMoney(payment.amount)}</span>
                    <Badge tone="warning">Pending</Badge>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section className="panel occupancy-quick">
          <div className="panel-head">
            <h2>Occupancy</h2>
            <Badge tone={level === 'full' ? 'danger' : level === 'busy' ? 'warning' : 'success'}>
              {crowdCopy[level].label}
            </Badge>
          </div>
          <div className="occupancy-quick__number">
            <strong>{state.occupancy.count}</strong>
            <span>/ {state.occupancy.capacity}</span>
          </div>
          <Meter
            value={state.occupancy.count}
            max={state.occupancy.capacity}
            tone={level === 'full' ? 'danger' : level === 'busy' ? 'warning' : 'accent'}
            label="Current gym occupancy"
          />
          <p className="occupancy-quick__meta">
            <Clock size={14} aria-hidden /> Updated {formatRelative(state.occupancy.updatedAt)} by{' '}
            {state.occupancy.updatedBy}
          </p>
          <Link to="/staff/occupancy" className="btn btn--secondary btn--block">
            Update headcount
          </Link>
        </section>

        <section className="panel today-panel">
          <div className="panel-head">
            <h2>Today's classes</h2>
            <span className="panel-head__meta">
              <Ticket size={15} aria-hidden /> {appReservations} app reservations
            </span>
          </div>
          {todayClasses.length === 0 ? (
            <p className="muted-copy">No group classes scheduled today.</p>
          ) : (
            <ul className="today-list">
              {todayClasses.map((session) => (
                <li key={session.id}>
                  <span className="today-list__time">{session.startTime}</span>
                  <div>
                    <strong>{session.name}</strong>
                    <span>
                      {session.instructor} · {session.room}
                    </span>
                  </div>
                  <span className="today-list__count">
                    {session.booked}/{session.capacity}
                  </span>
                  <Badge tone={session.booked >= session.capacity ? 'danger' : 'neutral'}>
                    {session.booked >= session.capacity ? 'Full' : 'Open'}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel secondary-panel">
          <div className="panel-head">
            <h2>Class reservations</h2>
            <Badge tone="neutral" icon={ClipboardList}>
              Should-have
            </Badge>
          </div>
          <p>
            The reservation overview is a secondary feature in the backlog. Open it to see every
            class place booked through member accounts.
          </p>
          <Link to="/staff/reservations" className="text-link">
            Open reservations overview <ArrowRight size={15} aria-hidden />
          </Link>
        </section>
      </div>
    </div>
  )
}
