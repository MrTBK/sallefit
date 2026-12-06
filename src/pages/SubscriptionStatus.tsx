import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, BadgeCheck, CircleCheck, Clock, CreditCard, XCircle } from 'lucide-react'
import { Badge, EmptyState, PageHeader } from '../components/ui'
import { useApp } from '../store/AppStore'
import { formatDate, formatDateTime, formatMoney } from '../lib/format'
import type { RequestStatus } from '../types'

const statusTone: Record<RequestStatus, 'warning' | 'success' | 'danger'> = {
  pending: 'warning',
  approved: 'success',
  rejected: 'danger',
}

const statusLabel: Record<RequestStatus, string> = {
  pending: 'Pending review',
  approved: 'Approved',
  rejected: 'Not approved',
}

export function SubscriptionStatus() {
  const { state, user } = useApp()
  const [params] = useSearchParams()
  if (!user) return null

  const plan = state.plans.find((p) => p.id === user.activePlanId)
  const requests = state.requests
    .filter((r) => r.memberId === user.id)
    .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt))
  const justSubmitted = params.get('submitted') === '1'

  return (
    <div className="page">
      <PageHeader
        title="My membership"
        description="Your active plan and every subscription request attached to your account."
        actions={
          <Link to="/member/plans" className="btn btn--secondary">
            <CreditCard size={17} aria-hidden />
            View plans
          </Link>
        }
      />

      {justSubmitted ? (
        <div className="alert alert--success" role="status">
          <CircleCheck size={19} aria-hidden />
          <span>
            <strong>Request submitted.</strong> The plan is now attached to your account with a
            pending status.
          </span>
        </div>
      ) : null}

      {plan ? (
        <section className="active-plan">
          <div className="active-plan__main">
            <Badge tone="success" icon={BadgeCheck}>
              Active membership
            </Badge>
            <h2>{plan.name}</h2>
            <p>{plan.tagline}</p>
            <ul className="active-plan__benefits">
              {plan.benefits.slice(0, 4).map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
          <dl className="active-plan__facts">
            <div>
              <dt>Price</dt>
              <dd>{formatMoney(plan.price)} / {plan.billing}</dd>
            </div>
            <div>
              <dt>Duration</dt>
              <dd>
                {plan.durationMonths} {plan.durationMonths === 1 ? 'month' : 'months'}
              </dd>
            </div>
            <div>
              <dt>Member since</dt>
              <dd>{formatDate(user.joinedAt, true)}</dd>
            </div>
          </dl>
        </section>
      ) : (
        <EmptyState
          icon={CreditCard}
          title="No active membership yet"
          body="Your account does not have a plan attached. Choose one and send a subscription request to get started."
          action={{ label: 'Compare plans', to: '/member/plans' }}
        />
      )}

      <section className="requests-section">
        <div className="section-heading-row">
          <h2>Subscription requests</h2>
          <Badge tone="neutral">{requests.length} total</Badge>
        </div>

        {requests.length === 0 ? (
          <EmptyState
            icon={Clock}
            title="No requests yet"
            body="When you request a plan, it appears here with its member and plan association and its current status."
            action={{ label: 'Choose a plan', to: '/member/plans' }}
          />
        ) : (
          <ul className="request-list">
            {requests.map((request) => {
              const requestPlan = state.plans.find((p) => p.id === request.planId)
              return (
                <li key={request.id} className="request-row">
                  <span className={`request-row__icon request-row__icon--${request.status}`}>
                    {request.status === 'approved' ? (
                      <BadgeCheck size={20} aria-hidden />
                    ) : request.status === 'rejected' ? (
                      <XCircle size={20} aria-hidden />
                    ) : (
                      <Clock size={20} aria-hidden />
                    )}
                  </span>
                  <div className="request-row__main">
                    <div>
                      <h3>{requestPlan?.name ?? 'Plan'} plan</h3>
                      <Badge tone={statusTone[request.status]}>{statusLabel[request.status]}</Badge>
                    </div>
                    <p>
                      Requested {formatDateTime(request.requestedAt)}
                      {request.decidedAt ? ` · Decided ${formatDateTime(request.decidedAt)}` : ''}
                    </p>
                    <p className="request-row__note">
                      {request.status === 'pending'
                        ? 'Waiting for gym staff to review. Status changes are handled outside this prototype.'
                        : request.status === 'approved'
                          ? 'Approved by gym staff. The plan is active on this account.'
                          : 'This request was not approved. Speak to the front desk for the next step.'}
                    </p>
                  </div>
                  <Link to={`/member/plans/${request.planId}`} className="request-row__link">
                    Plan details <ArrowRight size={15} aria-hidden />
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <p className="page-note">
        Request status values in this prototype: pending, approved, rejected. Payment records are
        managed separately by staff.
      </p>
    </div>
  )
}
