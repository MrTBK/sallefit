import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, CreditCard, Info } from 'lucide-react'
import { Badge, PageHeader } from '../components/ui'
import { useApp } from '../store/AppStore'
import { useToast } from '../components/Toast'
import { formatMoney } from '../lib/format'

export function PlanDetail() {
  const { state, user, actions } = useApp()
  const { push } = useToast()
  const navigate = useNavigate()
  const { planId } = useParams()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (!user) return null
  const plan = state.plans.find((p) => p.id === planId && p.available)

  if (!plan) {
    return (
      <div className="page">
        <PageHeader title="Plan not available" description="This plan is not in the member catalogue." />
        <Link to="/member/plans" className="btn btn--primary">
          Back to plans
        </Link>
      </div>
    )
  }

  const isActive = plan.id === user.activePlanId
  const pending = state.requests.find((r) => r.memberId === user.id && r.status === 'pending')
  const isPending = pending?.planId === plan.id
  const blocked = isActive || Boolean(pending)

  const confirm = () => {
    if (blocked || submitting) return
    setError('')
    setSubmitting(true)
    window.setTimeout(() => {
      const result = actions.requestSubscription(plan.id)
      setSubmitting(false)
      if (!result.ok) {
        setError(result.error)
        push('error', 'Request not sent', result.error)
        return
      }
      push('success', 'Subscription request sent.', `${plan.name} is now awaiting review.`)
      navigate('/member/subscription?submitted=1')
    }, 450)
  }

  return (
    <div className="page">
      <Link to="/member/plans" className="back-link">
        <ArrowLeft size={16} aria-hidden />
        All plans
      </Link>

      <PageHeader title={plan.name} description={plan.tagline} />

      <div className="plan-detail">
        <section className="panel plan-detail__main">
          <div className="plan-detail__price">
            <strong>{formatMoney(plan.price)}</strong>
            <span>per {plan.billing === 'month' ? 'month' : 'year'}</span>
          </div>
          <p>
            {plan.durationMonths === 1
              ? 'One month of access from activation.'
              : `${plan.durationMonths} months of access from activation.`}{' '}
            This request is for the {plan.name} plan.
          </p>

          <h2>What is included</h2>
          <ul className="benefit-list">
            {plan.benefits.map((benefit) => (
              <li key={benefit}>
                <span>
                  <Check size={15} aria-hidden />
                </span>
                {benefit}
              </li>
            ))}
          </ul>

          <div className="info-block">
            <Info size={18} aria-hidden />
            <p>
              SalleFit records your subscription request and its status. It does not process card
              payments or take a deposit in this prototype.
            </p>
          </div>
        </section>

        <aside className="panel confirm-panel">
          <h2>Confirm your request</h2>
          <dl className="summary-list">
            <div>
              <dt>Member</dt>
              <dd>
                {user.name}
                <span>{user.email}</span>
              </dd>
            </div>
            <div>
              <dt>Plan</dt>
              <dd>{plan.name}</dd>
            </div>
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
              <dt>Status after sending</dt>
              <dd>
                <Badge tone="warning">Pending review</Badge>
              </dd>
            </div>
          </dl>

          {error ? (
            <p className="form-error" role="alert">
              {error}
            </p>
          ) : null}

          {isActive ? (
            <div className="confirm-panel__blocked">
              <Badge tone="success" icon={Check}>
                Current plan
              </Badge>
              <p>You already have this plan active.</p>
            </div>
          ) : isPending ? (
            <div className="confirm-panel__blocked">
              <Badge tone="warning">Awaiting review</Badge>
              <p>This request is already pending.</p>
            </div>
          ) : pending ? (
            <div className="confirm-panel__blocked">
              <Badge tone="warning">Request pending</Badge>
              <p>You already have a request awaiting review. Follow it under My membership.</p>
            </div>
          ) : (
            <button
              className="btn btn--primary btn--block btn--lg"
              onClick={confirm}
              disabled={submitting}
            >
              {submitting ? 'Sending request…' : 'Send subscription request'}
              {!submitting ? <ArrowRight size={18} aria-hidden /> : null}
            </button>
          )}

          <p className="confirm-panel__fineprint">
            <CreditCard size={15} aria-hidden /> No card details are collected.
          </p>
        </aside>
      </div>
    </div>
  )
}
