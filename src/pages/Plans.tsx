import { Link } from 'react-router-dom'
import { ArrowRight, BadgeCheck, Check, Clock } from 'lucide-react'
import { Badge, PageHeader } from '../components/ui'
import { useApp } from '../store/AppStore'
import { availablePlans } from '../lib/domain'
import { formatMoney } from '../lib/format'

export function Plans() {
  const { state, user } = useApp()
  if (!user) return null

  const plans = availablePlans(state.plans)
  const pending = state.requests.find((r) => r.memberId === user.id && r.status === 'pending')
  const activePlan = state.plans.find((p) => p.id === user.activePlanId)

  return (
    <div className="page">
      <PageHeader
        title="Membership plans"
        description="Choose the access that fits your week. Requests are reviewed by gym staff; no payment is taken here."
      />

      {pending ? (
        <div className="notice notice--warning">
          <Clock size={18} aria-hidden />
          <div>
            <strong>A subscription request is already pending review.</strong>
            <p>You can follow its status under My membership.</p>
          </div>
          <Link to="/member/subscription" className="btn btn--secondary btn--sm">
            View status
          </Link>
        </div>
      ) : activePlan ? (
        <div className="notice notice--success">
          <BadgeCheck size={18} aria-hidden />
          <div>
            <strong>You are on the {activePlan.name} plan.</strong>
            <p>Requesting another plan replaces it only after staff approval.</p>
          </div>
        </div>
      ) : null}

      <div className="plan-grid">
        {plans.map((plan) => {
          const isActive = plan.id === user.activePlanId
          const isPending = pending?.planId === plan.id
          return (
            <article key={plan.id} className={`plan-card${plan.featured ? ' plan-card--featured' : ''}`}>
              {plan.featured ? <span className="plan-card__flag">Most popular</span> : null}
              <div className="plan-card__head">
                <h2>{plan.name}</h2>
                {isActive ? (
                  <Badge tone="success" icon={BadgeCheck}>
                    Current
                  </Badge>
                ) : null}
              </div>
              <p className="plan-card__tagline">{plan.tagline}</p>
              <div className="plan-card__price">
                <strong>{formatMoney(plan.price)}</strong>
                <span> / {plan.billing}</span>
              </div>
              <p className="plan-card__duration">
                {plan.durationMonths === 1 ? '1 month access' : `${plan.durationMonths} months access`}
              </p>

              <ul className="plan-card__benefits">
                {plan.benefits.map((benefit) => (
                  <li key={benefit}>
                    <Check size={16} aria-hidden />
                    {benefit}
                  </li>
                ))}
              </ul>

              {isActive ? (
                <button className="btn btn--secondary btn--block" disabled>
                  Current plan
                </button>
              ) : isPending ? (
                <button className="btn btn--secondary btn--block" disabled>
                  Awaiting review
                </button>
              ) : (
                <Link
                  to={`/member/plans/${plan.id}`}
                  className={`btn btn--block${plan.featured ? ' btn--light' : ' btn--primary'}`}
                >
                  Request {plan.name}
                  <ArrowRight size={17} aria-hidden />
                </Link>
              )}
            </article>
          )
        })}
      </div>

      <p className="page-note">
        A subscription request records the member and plan and gives you a status to follow. Payment
        processing is outside this prototype.
      </p>
    </div>
  )
}
