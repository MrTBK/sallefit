import { Clock, Gauge, Info, ShieldCheck, Users } from 'lucide-react'
import { Badge, Meter, PageHeader } from '../components/ui'
import { useApp } from '../store/AppStore'
import { occupancyLevel } from '../lib/domain'
import { crowdCopy, formatDateTime, formatRelative } from '../lib/format'
import type { CrowdLevel } from '../types'

const levels: { level: CrowdLevel; range: string }[] = [
  { level: 'quiet', range: 'Under 40% full' },
  { level: 'steady', range: '40% to 69% full' },
  { level: 'busy', range: '70% to 94% full' },
  { level: 'full', range: '95% or more' },
]

export function MemberOccupancy() {
  const { state } = useApp()
  const { occupancy } = state
  const level = occupancyLevel(occupancy.count, occupancy.capacity)
  const crowd = crowdCopy[level]
  const pct = Math.round((occupancy.count / occupancy.capacity) * 100)

  return (
    <div className="page">
      <PageHeader
        title="Gym occupancy"
        description="The headcount is entered by gym staff and timestamped on every update."
      />

      <div className="occ-layout">
        <section className="occ-hero">
          <div className="occ-hero__head">
            <span>
              <Users size={18} aria-hidden /> Current headcount
            </span>
            <Badge tone={level === 'full' ? 'danger' : level === 'busy' ? 'warning' : 'success'}>
              {crowd.label}
            </Badge>
          </div>

          <div className="occ-hero__number">
            <strong>{occupancy.count}</strong>
            <span>/ {occupancy.capacity} people</span>
          </div>

          <Meter
            value={occupancy.count}
            max={occupancy.capacity}
            tone={level === 'full' ? 'danger' : level === 'busy' ? 'warning' : 'accent'}
            label="Current gym occupancy"
          />
          <p className="occ-hero__pct">{pct}% of capacity</p>

          <div className="occ-hero__foot">
            <p>
              <Clock size={15} aria-hidden /> Last updated {formatRelative(occupancy.updatedAt)} ·{' '}
              {formatDateTime(occupancy.updatedAt)}
            </p>
            <p>
              <ShieldCheck size={15} aria-hidden /> Entered manually by {occupancy.updatedBy}
            </p>
          </div>
        </section>

        <aside className="occ-side">
          <section className="panel">
            <h2>What this means</h2>
            <p className="occ-side__crowd">{crowd.note}</p>
            <ul className="level-list">
              {levels.map((item) => {
                const copy = crowdCopy[item.level]
                return (
                  <li key={item.level} className={item.level === level ? 'is-current' : ''}>
                    <span className={`level-dot level-dot--${item.level}`} aria-hidden />
                    <div>
                      <strong>
                        {copy.label}
                        {item.level === level ? <span className="level-now">You are here</span> : null}
                      </strong>
                      <span>{item.range}</span>
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>

          <div className="info-block info-block--panel">
            <Info size={18} aria-hidden />
            <p>
              Floor headcount is logged by our reception staff throughout opening hours so members
              always see the most recent desk count.
            </p>
          </div>

          <section className="panel occ-side__capacity">
            <Gauge size={20} aria-hidden />
            <div>
              <strong>{occupancy.capacity} people</strong>
              <span>Maximum occupancy of the gym floor</span>
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}
