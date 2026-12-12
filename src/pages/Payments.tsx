import { useState } from 'react'
import { Check, CreditCard, Info, Wallet, X } from 'lucide-react'
import { Badge, EmptyState, PageHeader } from '../components/ui'
import { useApp } from '../store/AppStore'
import { useToast } from '../components/Toast'
import { filterPayments, totalUnpaid } from '../lib/domain'
import { formatDate, formatDateTime, formatMoney } from '../lib/format'
import type { PaymentFilter } from '../types'

const filters: { id: PaymentFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'paid', label: 'Paid' },
]

export function Payments() {
  const { state, actions } = useApp()
  const { push } = useToast()
  const [filter, setFilter] = useState<PaymentFilter>('all')
  const rows = filterPayments(state.payments, filter)
  const pendingRows = state.payments.filter((p) => p.status === 'pending')
  const paid = state.payments.filter((p) => p.status === 'paid')
  const pendingRequests = state.requests
    .filter((r) => r.status === 'pending')
    .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt))

  const countFor = (id: PaymentFilter) =>
    id === 'all' ? state.payments.length : state.payments.filter((p) => p.status === id).length

  const handleDecision = (requestId: string, decision: 'approved' | 'rejected') => {
    const result = actions.decideRequest(requestId, decision)
    if (!result.ok) {
      push('error', 'Could not update request', result.error)
      return
    }
    push(
      decision === 'approved' ? 'success' : 'info',
      decision === 'approved' ? 'Membership approved.' : 'Request declined.',
      decision === 'approved'
        ? 'Plan activated and pending payment added to the ledger.'
        : 'Member request marked as not approved.',
    )
  }

  const handleMarkPaid = (paymentId: string) => {
    const result = actions.markPaid(paymentId)
    if (!result.ok) {
      push('error', 'Update failed', result.error)
      return
    }
    push('success', 'Payment recorded as paid.')
  }

  return (
    <div className="page">
      <PageHeader
        title="Billing & requests"
        description="Approve pending membership requests and settle front-desk payments."
      />

      {pendingRequests.length > 0 ? (
        <section aria-labelledby="pending-requests-heading">
          <div className="section-heading-row">
            <h2 id="pending-requests-heading">Pending membership requests</h2>
            <Badge tone="warning">{pendingRequests.length} awaiting review</Badge>
          </div>
          <div className="request-queue">
            {pendingRequests.map((request) => {
              const member = state.users.find((u) => u.id === request.memberId)
              const plan = state.plans.find((p) => p.id === request.planId)
              return (
                <div key={request.id} className="request-queue__item">
                  <div className="request-queue__who">
                    <span className="member-cell__avatar" aria-hidden>
                      {member?.name.slice(0, 1) ?? '?'}
                    </span>
                    <div>
                      <strong>
                        {member?.name ?? 'Member'} · {plan?.name ?? 'Plan'} ({plan ? formatMoney(plan.price) : ''})
                      </strong>
                      <span>
                        {member?.email ?? ''} · Requested {formatDateTime(request.requestedAt)}
                      </span>
                    </div>
                  </div>
                  <div className="request-queue__actions">
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => handleDecision(request.id, 'rejected')}
                    >
                      <X size={15} aria-hidden />
                      Decline
                    </button>
                    <button
                      type="button"
                      className="btn btn--primary btn--sm"
                      onClick={() => handleDecision(request.id, 'approved')}
                    >
                      <Check size={15} aria-hidden />
                      Approve
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      ) : null}

      <div className="payment-summary">
        <div>
          <span className="payment-summary__icon">
            <Wallet size={18} aria-hidden />
          </span>
          <div>
            <span>Pending amount</span>
            <strong>{formatMoney(totalUnpaid(state.payments))}</strong>
          </div>
          <Badge tone="warning">{pendingRows.length} pending</Badge>
        </div>
        <div>
          <span className="payment-summary__icon payment-summary__icon--green">
            <CreditCard size={18} aria-hidden />
          </span>
          <div>
            <span>Settled as paid</span>
            <strong>{formatMoney(paid.reduce((sum, p) => sum + p.amount, 0))}</strong>
          </div>
          <Badge tone="success">{paid.length} paid</Badge>
        </div>
      </div>

      <div className="table-toolbar">
        <div className="segmented" role="group" aria-label="Filter payments">
          {filters.map((item) => (
            <button
              key={item.id}
              className={filter === item.id ? 'is-active' : ''}
              onClick={() => setFilter(item.id)}
              aria-pressed={filter === item.id}
            >
              {item.label}
              <span>{countFor(item.id)}</span>
            </button>
          ))}
        </div>
        <p className="table-toolbar__note">Sorted by most recent</p>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="No payments match this filter"
          body="Switch the filter to see the other payment records."
        />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Member</th>
                <th scope="col">Plan</th>
                <th scope="col">Date</th>
                <th scope="col" className="num">
                  Amount
                </th>
                <th scope="col">Status</th>
                <th scope="col" className="num">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {[...rows]
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((payment) => {
                  const member = state.users.find((u) => u.id === payment.memberId)
                  return (
                    <tr key={payment.id} className={payment.status === 'pending' ? 'row--pending' : ''}>
                      <td>
                        <div className="member-cell">
                          <span className="member-cell__avatar" aria-hidden>
                            {member?.name.slice(0, 1) ?? '?'}
                          </span>
                          <div>
                            <strong>{member?.name ?? 'Unknown member'}</strong>
                            <span>{member?.email ?? 'No email on record'}</span>
                          </div>
                        </div>
                      </td>
                      <td>{payment.planName}</td>
                      <td>{formatDate(payment.date)}</td>
                      <td className="num">{formatMoney(payment.amount)}</td>
                      <td>
                        <Badge tone={payment.status === 'paid' ? 'success' : 'warning'}>
                          {payment.status === 'paid' ? 'Paid' : 'Pending'}
                        </Badge>
                      </td>
                      <td className="table-action-cell">
                        {payment.status === 'pending' ? (
                          <button
                            type="button"
                            className="btn btn--primary btn--sm"
                            onClick={() => handleMarkPaid(payment.id)}
                          >
                            Mark paid
                          </button>
                        ) : (
                          <span style={{ color: 'var(--faint)', fontSize: 12 }}>Settled</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
            </tbody>
          </table>
        </div>
      )}

      <div className="info-block">
        <Info size={18} aria-hidden />
        <p>
          Payments are settled at reception by card or SEPA transfer and marked paid here once
          confirmed.
        </p>
      </div>
    </div>
  )
}
