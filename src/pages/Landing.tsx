import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  CircleCheck,
  Clock,
  CreditCard,
  Gauge,
  Info,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { SiteHeader } from '../components/SiteHeader'
import { Brand } from '../components/Brand'
import { Badge, Meter } from '../components/ui'
import { useApp } from '../store/AppStore'
import { occupancyLevel, upcomingClasses } from '../lib/domain'
import { crowdCopy, formatClassDate, formatRelative, formatTimeRange } from '../lib/format'

export function Landing() {
  const { state } = useApp()
  const { occupancy } = state
  const level = occupancyLevel(occupancy.count, occupancy.capacity)
  const crowd = crowdCopy[level]
  const nextClass = upcomingClasses(state.classes)[0]
  const remaining = nextClass ? nextClass.capacity - nextClass.booked : 0

  return (
    <div className="site">
      <SiteHeader />

      <main>
        <section className="hero">
          <div className="container hero__grid">
            <div className="hero__copy">
              <h1>Your training week, in one clear place.</h1>
              <p className="lede">
                Compare memberships, reserve a class and check how busy the gym is before you leave
                the house. SalleFit puts the member journey and the front desk on the same page.
              </p>
              <div className="hero__actions">
                <Link to="/register" className="btn btn--primary btn--lg">
                  Create your account
                  <ArrowRight size={18} aria-hidden />
                </Link>
                <Link to="/login" className="btn btn--secondary btn--lg">
                  Explore the demo
                </Link>
              </div>
              <p className="hero__note">
                <ShieldCheck size={17} aria-hidden />
                Demo accounts for both roles. No card details required.
              </p>
            </div>

            <div className="hero-visual">
              <span className="sample-flag">Sample member view</span>
              <div className="hero-panel">
                <div className="hero-panel__head">
                  <span>Today at SalleFit</span>
                  <Badge tone={level === 'quiet' ? 'success' : level === 'full' ? 'danger' : 'warning'}>
                    {crowd.label}
                  </Badge>
                </div>

                <div className="hero-occ">
                  <div className="hero-occ__number">
                    <strong>{occupancy.count}</strong>
                    <span>/ {occupancy.capacity}</span>
                    <p>people in the gym</p>
                  </div>
                  <Meter
                    value={occupancy.count}
                    max={occupancy.capacity}
                    tone={level === 'full' ? 'danger' : level === 'busy' ? 'warning' : 'accent'}
                    label="Current gym occupancy"
                  />
                  <p className="hero-occ__meta">
                    <Clock size={14} aria-hidden /> Updated {formatRelative(occupancy.updatedAt)}
                  </p>
                </div>

                {nextClass ? (
                  <div className="hero-class">
                    <div className="hero-class__date">
                      <span>{formatClassDate(nextClass.date)}</span>
                      <strong>{nextClass.startTime}</strong>
                    </div>
                    <div className="hero-class__body">
                      <span>Your next class</span>
                      <strong>{nextClass.name}</strong>
                      <p>
                        {formatTimeRange(nextClass.startTime, nextClass.durationMin)} · {nextClass.room}
                      </p>
                    </div>
                    <Badge tone={remaining <= 2 ? 'warning' : 'success'}>{remaining} left</Badge>
                  </div>
                ) : null}
              </div>

              <div className="hero-float hero-float--confirm">
                <span className="hero-float__icon hero-float__icon--green">
                  <CircleCheck size={18} aria-hidden />
                </span>
                <div>
                  <span>Place confirmed</span>
                  <strong>{nextClass ? nextClass.name : 'Yoga Flow'}</strong>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="modules">
          <div className="container">
            <div className="section-head">
              <h2>Everything the gym day needs.</h2>
              <p>
                Three modules cover the work that usually lives across a paper diary, a payment
                sheet and a busy front desk.
              </p>
            </div>

            <div className="module-grid">
              <article className="module">
                <div className="module__top">
                  <span className="module__icon">
                    <CreditCard size={22} aria-hidden />
                  </span>
                  <span className="module__meta">Members</span>
                </div>
                <h3>Memberships and payments</h3>
                <p>
                  Members compare plans, send a subscription request and follow its status. Staff
                  see recorded payments and the ones still pending.
                </p>
                <ul className="check-list">
                  <li>Plan name, price, duration and benefits</li>
                  <li>Request status for each member</li>
                  <li>Payment records with clear pending rows</li>
                </ul>
              </article>

              <article className="module">
                <div className="module__top">
                  <span className="module__icon">
                    <CalendarDays size={22} aria-hidden />
                  </span>
                  <span className="module__meta">Bookings</span>
                </div>
                <h3>Classes and reservations</h3>
                <p>
                  A weekly schedule with real capacity. Members reserve a place when one remains,
                  and a full class closes the door with a clear explanation.
                </p>
                <ul className="check-list">
                  <li>Yoga, spinning, HIIT and Pilates</li>
                  <li>Live places remaining on every class</li>
                  <li>Reservation list for members and staff</li>
                </ul>
              </article>

              <article className="module">
                <div className="module__top">
                  <span className="module__icon">
                    <Gauge size={22} aria-hidden />
                  </span>
                  <span className="module__meta">Front desk</span>
                </div>
                <h3>Gym occupancy</h3>
                <p>
                  Staff enter the current headcount. Members see that number, a crowd level and the
                  exact time of the last update.
                </p>
                <ul className="check-list">
                  <li>Manual staff update, no sensors</li>
                  <li>Timestamp on every change</li>
                  <li>Member view updates immediately</li>
                </ul>
              </article>
            </div>
          </div>
        </section>

        <section className="section section--journey" id="journey">
          <div className="container journey">
            <div className="journey__intro">
              <h2>From browsing to booked in three steps.</h2>
              <p>
                The member path is short on purpose. Each step keeps the next action visible, whether
                that is choosing a plan or finding a class with room.
              </p>
              <Link to="/register" className="text-link">
                Start with an account <ArrowRight size={16} aria-hidden />
              </Link>
            </div>

            <ol className="steps">
              <li>
                <span className="steps__num">1</span>
                <div>
                  <h3>Choose a membership</h3>
                  <p>
                    Compare duration, price and benefits, then send a subscription request for the
                    plan that fits.
                  </p>
                </div>
              </li>
              <li>
                <span className="steps__num">2</span>
                <div>
                  <h3>Track the request</h3>
                  <p>
                    The request keeps its member and plan association, and its status stays visible
                    in the member area.
                  </p>
                </div>
              </li>
              <li>
                <span className="steps__num">3</span>
                <div>
                  <h3>Book your next class</h3>
                  <p>
                    Pick a session with places left. Capacity is checked before the reservation is
                    confirmed.
                  </p>
                </div>
              </li>
            </ol>
          </div>
        </section>

        <section className="staff-band" id="staff">
          <div className="container staff-band__grid">
            <div className="staff-band__copy">
              <h2>Front desk clarity, without the clipboard.</h2>
              <p>
                Staff get one operational view: which payments need attention, how many people are
                in the building, and which classes are filling up.
              </p>
              <ul className="check-list check-list--light">
                <li>Pending payments stand out before anything else</li>
                <li>Occupancy updates record the value, time and author</li>
                <li>Class reservations appear as a marked secondary view</li>
              </ul>
              <Link to="/login" className="btn btn--light btn--lg">
                Open the staff demo
                <ArrowRight size={18} aria-hidden />
              </Link>
            </div>

            <div className="staff-preview" aria-label="Preview of the staff workspace">
              <div className="staff-preview__panel">
                <div className="staff-preview__head">
                  <span>Recorded payments</span>
                  <Badge tone="warning">2 pending</Badge>
                </div>
                <div className="mini-row">
                  <span>Lina Petit</span>
                  <span>€29</span>
                  <Badge tone="warning">Pending</Badge>
                </div>
                <div className="mini-row">
                  <span>Sofia Almeida</span>
                  <span>€49</span>
                  <Badge tone="warning">Pending</Badge>
                </div>
                <div className="mini-row">
                  <span>Marco Rossi</span>
                  <span>€449</span>
                  <Badge tone="success">Paid</Badge>
                </div>
              </div>

              <div className="staff-preview__panel staff-preview__panel--occ">
                <div className="staff-preview__head">
                  <span>Occupancy update</span>
                  <Badge tone="success">Saved</Badge>
                </div>
                <div className="occ-preview">
                  <div>
                    <strong>32</strong>
                    <span>/ 60</span>
                  </div>
                  <Meter value={32} max={60} label="Occupancy preview" />
                  <p>
                    <Users size={14} aria-hidden /> Updated by Thomas Bernard · 12 min ago
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="scope-strip">
          <div className="container scope-strip__inner">
            <Info size={20} aria-hidden />
            <p>
              <strong>Clear scope.</strong> SalleFit records payments but does not process cards.
              Occupancy is entered by staff, not detected by cameras or sensors. The reservations
              overview for managers is a listed Should-have.
            </p>
          </div>
        </section>

        <section className="cta">
          <div className="container cta__inner">
            <div>
              <h2>Try the whole journey.</h2>
              <p>Sign in as a member or as staff. The demo data is ready and reversible.</p>
            </div>
            <div className="cta__actions">
              <Link to="/login" className="btn btn--primary btn--lg">
                Use a demo account
              </Link>
              <Link to="/register" className="btn btn--secondary btn--lg">
                Create a member account
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container site-footer__inner">
          <div>
            <Brand />
            <p>Memberships, group classes and occupancy for one gym.</p>
          </div>
          <div className="site-footer__links">
            <Link to="/login">Sign in</Link>
            <Link to="/register">Create account</Link>
            <a href="#modules">Modules</a>
            <a href="#staff">For staff</a>
          </div>
          <p className="site-footer__note">
            Prototype built from the SALLEFIT Jira backlog. All people, payments and classes shown
            are demonstration data.
          </p>
        </div>
      </footer>
    </div>
  )
}
