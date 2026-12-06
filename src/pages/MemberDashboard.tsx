import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Clock,
  CreditCard,
  Gauge,
  MapPin,
  Ticket,
} from 'lucide-react'
import { Badge, Meter, PageHeader } from '../components/ui'
import { useApp } from '../store/AppStore'
import { occupancyLevel, upcomingClasses } from '../lib/domain'
import {
  crowdCopy,
  formatClassDate,
  formatDate,
  formatMoney,
  formatRelative,
  formatTimeRange,
} from '../lib/format'

export function MemberDashboard() {
  const { state, user } = useApp()
  if (!user) return null

  const plan = state.plans.find((p) => p.id === user.activePlanId)
  const pendingRequest = state.requests.find((r) => r.memberId === user.id && r.status === 'pending')
  const pendingPlan = pendingRequest ? state.plans.find((p) => p.id === pendingRequest.planId) : null

  const myClassIds = new Set(
    state.reservations.filter((r) => r.memberId === user.id).map((r) => r.classId),
  )
  const nextClass = upcomingClasses(state.classes).find((c) => myClassIds.has(c.id))

  const { occupancy } = state
  const level = occupancyLevel(occupancy.count, occupancy.capacity)
  const crowd = crowdCopy[level]

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  return (
    <div className="page">
      <PageHeader
        title={`${greeting}, ${user.name.split(' ')[0]}.`}
        description={`${today}. Here is your training week at a glance.`}
        actions={
          <Link to="/member/classes" className="btn btn--primary">
            <CalendarDays size={17} aria-hidden />
            Book a class
          </Link>
        }
      />

      <div className="dash-grid">
        <section className={`panel membership-panel${plan ? ' membership-panel--active' : ''}`}>
          <div className="panel-head">
            <Badge tone={plan ? 'success' : 'neutral'} icon={plan ? BadgeCheck : CreditCard}>
              {plan ? 'Active membership' : 'No active plan'}
            </Badge>
            <Link to="/member/subscription" className="panel-head__link">
              Details
            </Link>
          </div>

          {plan ? (
            <>
              <h2 className="membership-panel__name">{plan.name}</h2>
              <p className="membership-panel__price">
                {formatMoney(plan.price)}
                <span> / {plan.billing}</span>
              </p>
              <p className="membership-panel__tagline">{plan.tagline}</p>
              <div className="membership-panel__meta">
                <div>
                  <span>Duration</span>
                  <strong>
                    {plan.durationMonths} {plan.durationMonths === 1 ? 'month' : 'months'}
                  </strong>
                </div>
                <div>
                  <span>Member since</span>
                  <strong>{formatDate(user.joinedAt, true)}</strong>
                </div>
              </div>
            </>
          ) : (
            <>
              <h2 className="membership-panel__name">Pick a plan to get started.</h2>
              <p className="membership-panel__tagline">
                Your account is ready. Choose a membership and send a subscription request.
              </p>
              <Link to="/member/plans" className="btn btn--light membership-panel__cta">
                Compare plans
                <ArrowRight size={17} aria-hidden />
              </Link>
            </>
          )}

          {pendingPlan ? (
            <div className="membership-panel__pending">
              <Clock size={16} aria-hidden />
              {pendingPlan.name} request is awaiting review.
            </div>
          ) : null}
        </section>

        <section className="panel occupancy-card">
          <div className="panel-head">
            <h2>Gym right now</h2>
            <Badge tone={level === 'full' ? 'danger' : level === 'busy' ? 'warning' : 'success'}>
              {crowd.label}
            </Badge>
          </div>
          <div className="occupancy-card__number">
            <strong>{occupancy.count}</strong>
            <span>/ {occupancy.capacity}</span>
          </div>
          <Meter
            value={occupancy.count}
            max={occupancy.capacity}
            tone={level === 'full' ? 'danger' : level === 'busy' ? 'warning' : 'accent'}
            label="Current gym occupancy"
          />
          <p className="occupancy-card__note">{crowd.note}</p>
          <p className="occupancy-card__meta">
            <Clock size={14} aria-hidden /> Updated {formatRelative(occupancy.updatedAt)}
          </p>
          <Link to="/member/occupancy" className="text-link text-link--sm">
            See the full occupancy view <ArrowRight size={15} aria-hidden />
          </Link>
        </section>

        <section className="panel next-class">
          <div className="panel-head">
            <h2>Next class</h2>
            <Link to="/member/reservations" className="panel-head__link">
              All reservations
            </Link>
          </div>

          {nextClass ? (
            <Link to={`/member/classes/${nextClass.id}`} className="next-class__body">
              <div className="next-class__date">
                <span>{formatClassDate(nextClass.date)}</span>
                <strong>{nextClass.startTime}</strong>
              </div>
              <div className="next-class__info">
                <h3>{nextClass.name}</h3>
                <p>
                  {formatTimeRange(nextClass.startTime, nextClass.durationMin)} · {nextClass.room}
                </p>
                <p>{nextClass.instructor}</p>
              </div>
              <Badge tone="success" icon={Ticket}>
                Confirmed
              </Badge>
            </Link>
          ) : (
            <div className="next-class__empty">
              <span className="next-class__empty-icon">
                <CalendarDays size={22} aria-hidden />
              </span>
              <div>
                <h3>No class booked yet</h3>
                <p>Browse this week's schedule and reserve a place while one is open.</p>
              </div>
              <Link to="/member/classes" className="btn btn--secondary btn--sm">
                View schedule
              </Link>
            </div>
          )}
        </section>

        <section className="panel quick-panel">
          <h2>Quick actions</h2>
          <div className="quick-list">
            <Link to="/member/classes" className="quick-link">
              <span className="quick-link__icon">
                <CalendarDays size={18} aria-hidden />
              </span>
              <span>
                <strong>Reserve a class</strong>
                <small>Yoga, spinning, HIIT and Pilates</small>
              </span>
              <ArrowRight size={16} aria-hidden />
            </Link>
            <Link to="/member/plans" className="quick-link">
              <span className="quick-link__icon">
                <CreditCard size={18} aria-hidden />
              </span>
              <span>
                <strong>Compare plans</strong>
                <small>Basic, Premium and Annual</small>
              </span>
              <ArrowRight size={16} aria-hidden />
            </Link>
            <Link to="/member/occupancy" className="quick-link">
              <span className="quick-link__icon">
                <Gauge size={18} aria-hidden />
              </span>
              <span>
                <strong>Check the gym</strong>
                <small>Current headcount and update time</small>
              </span>
              <ArrowRight size={16} aria-hidden />
            </Link>
            {nextClass ? (
              <Link to={`/member/classes/${nextClass.id}`} className="quick-link">
                <span className="quick-link__icon">
                  <MapPin size={18} aria-hidden />
                </span>
                <span>
                  <strong>{nextClass.room}</strong>
                  <small>Where your next class takes place</small>
                </span>
                <ArrowRight size={16} aria-hidden />
              </Link>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  )
}
