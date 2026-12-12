import { useState, type FormEvent } from 'react'
import { Clock, Gauge, Info, Save, ShieldCheck, Users } from 'lucide-react'
import { Badge, Meter, PageHeader } from '../components/ui'
import { useApp } from '../store/AppStore'
import { useToast } from '../components/Toast'
import { occupancyLevel } from '../lib/domain'
import { crowdCopy, formatDateTime, formatRelative } from '../lib/format'

export function StaffOccupancy() {
  const { state, actions } = useApp()
  const { push } = useToast()
  const [value, setValue] = useState(String(state.occupancy.count))
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  const { occupancy } = state
  const level = occupancyLevel(occupancy.count, occupancy.capacity)
  const crowd = crowdCopy[level]

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const result = actions.saveOccupancy(value)
    if (!result.ok) {
      setError(result.error)
      setSaved(false)
      return
    }
    setError('')
    setSaved(true)
    push('success', 'Occupancy updated.', `${Number(value)} people recorded. Member view is current.`)
  }

  return (
    <div className="page">
      <PageHeader
        title="Occupancy management"
        description="Enter the current number of people in the gym. Every save records the value, time and author."
      />

      <div className="staff-occ-grid">
        <section className="panel occ-form-panel">
          <form onSubmit={submit} noValidate>
            <label className="occ-form__label" htmlFor="headcount">
              People currently in the gym
            </label>
            <div className="occ-form__row">
              <input
                id="headcount"
                className={`occ-input${error ? ' is-invalid' : ''}`}
                type="number"
                min={0}
                max={occupancy.capacity}
                step={1}
                value={value}
                onChange={(e) => {
                  setValue(e.target.value)
                  setError('')
                  setSaved(false)
                }}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'headcount-error' : 'headcount-hint'}
              />
              <span className="occ-form__max">of {occupancy.capacity}</span>
              <button type="submit" className="btn btn--primary btn--lg">
                <Save size={17} aria-hidden />
                Save update
              </button>
            </div>
            {error ? (
              <p className="field__message" id="headcount-error" role="alert">
                {error}
              </p>
            ) : (
              <p className="field__hint" id="headcount-hint">
                Whole numbers from 0 to {occupancy.capacity}. The gym's maximum capacity is{' '}
                {occupancy.capacity}.
              </p>
            )}

            {saved ? (
              <div className="alert alert--success" role="status">
                <ShieldCheck size={18} aria-hidden />
                <span>
                  <strong>Update saved.</strong> {occupancy.count} people recorded at{' '}
                  {formatDateTime(occupancy.updatedAt)}. Members now see this value.
                </span>
              </div>
            ) : null}

            <dl className="occ-facts">
              <div>
                <dt>Current recorded value</dt>
                <dd>
                  <strong>{occupancy.count}</strong> people
                </dd>
              </div>
              <div>
                <dt>Last updated</dt>
                <dd>{formatDateTime(occupancy.updatedAt)}</dd>
              </div>
              <div>
                <dt>Updated by</dt>
                <dd>{occupancy.updatedBy}</dd>
              </div>
            </dl>
          </form>

          <div className="info-block">
            <Info size={18} aria-hidden />
            <p>
              Enter the current floor count observed at reception. Member screens update immediately
              with the new headcount and timestamp.
            </p>
          </div>
        </section>

        <aside className="staff-occ-side">
          <section className="occ-preview-card">
            <div className="occ-preview-card__head">
              <span>
                <Users size={17} aria-hidden /> Member view
              </span>
              <Badge tone={level === 'full' ? 'danger' : level === 'busy' ? 'warning' : 'success'}>
                {crowd.label}
              </Badge>
            </div>
            <div className="occ-preview-card__number">
              <strong>{occupancy.count}</strong>
              <span>/ {occupancy.capacity} people</span>
            </div>
            <Meter
              value={occupancy.count}
              max={occupancy.capacity}
              tone={level === 'full' ? 'danger' : level === 'busy' ? 'warning' : 'accent'}
              label="Current gym occupancy"
            />
            <p className="occ-preview-card__note">{crowd.note}</p>
            <p className="occ-preview-card__meta">
              <Clock size={14} aria-hidden /> Updated {formatRelative(occupancy.updatedAt)}
            </p>
          </section>

          <section className="panel">
            <h2>How the levels read</h2>
            <ul className="level-list level-list--compact">
              <li>
                <span className="level-dot level-dot--quiet" aria-hidden />
                <div>
                  <strong>Quiet</strong>
                  <span>Under 40% of capacity</span>
                </div>
              </li>
              <li>
                <span className="level-dot level-dot--steady" aria-hidden />
                <div>
                  <strong>Steady</strong>
                  <span>40% to 69% of capacity</span>
                </div>
              </li>
              <li>
                <span className="level-dot level-dot--busy" aria-hidden />
                <div>
                  <strong>Busy</strong>
                  <span>70% to 94% of capacity</span>
                </div>
              </li>
              <li>
                <span className="level-dot level-dot--full" aria-hidden />
                <div>
                  <strong>At capacity</strong>
                  <span>95% or more</span>
                </div>
              </li>
            </ul>
          </section>

          <section className="panel occ-side__capacity">
            <Gauge size={20} aria-hidden />
            <div>
              <strong>{occupancy.capacity} people</strong>
              <span>Gym floor maximum</span>
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}
