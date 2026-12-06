import { useState } from 'react'
import { CreditCard, Info, Wallet } from 'lucide-react'
import { Badge, EmptyState, PageHeader } from '../components/ui'
import { useApp } from '../store/AppStore'
import { filterPayments, totalUnpaid } from '../lib/domain'
import { formatDate, formatMoney } from '../lib/format'
import type { PaymentFilter } from '../types'

const filters: { id: PaymentFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'paid', label: 'Paid' },
]

export function Payments() {
  const { state } = useApp()
  const [filter, setFilter] = useState<PaymentFilter>('all')
  const rows = filterPayments(state.payments, filter)
  const pendingRows = state.payments.filter((p) => p.status === 'pending')
  const paid = state.payments.filter((p) => p.status === 'paid')

  const countFor = (id: PaymentFilter) =>
    id === 'all' ? state.payments.length : state.payments.filter((p) => p.status === id).length

  return (
    <div className="page">
      <PageHeader
        title="Payments"
        description="Recorded member payments. Pending rows are highlighted for follow-up."
      />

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
            <span>Recorded as paid</span>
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
          This screen monitors payment records only. SalleFit does not process card payments or
          connect to a payment gateway in this prototype.
        </p>
      </div>
    </div>
  )
}
