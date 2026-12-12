import { useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  Clock,
  CreditCard,
  Gauge,
  MapPin,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { SiteHeader } from '../components/SiteHeader'
import { Brand } from '../components/Brand'
import { Badge, Meter, SpotlightCard } from '../components/ui'
import { useApp } from '../store/AppStore'
import { availablePlans, occupancyLevel, upcomingClasses } from '../lib/domain'
import { crowdCopy, formatClassDate, formatMoney, formatRelative, formatTimeRange } from '../lib/format'
import { scrollToSection, useHeroReveal } from '../lib/motion'
import heroClubImg from '../assets/hero-club.jpg'
import studioClassesImg from '../assets/studio-classes.jpg'

export function Landing() {
  const { state } = useApp()
  const heroRef = useRef<HTMLElement>(null)
  useHeroReveal(heroRef)

  const { occupancy } = state
  const level = occupancyLevel(occupancy.count, occupancy.capacity)
  const crowd = crowdCopy[level]
  const upcoming = upcomingClasses(state.classes)
  const nextClass = upcoming[0]
  const previewClasses = upcoming.slice(0, 3)
  const plans = availablePlans(state.plans)
  const remaining = nextClass ? nextClass.capacity - nextClass.booked : 0

  return (
    <div className="site">
      <SiteHeader />

      <main>
        <section className="hero" ref={heroRef}>
          <div className="container hero__grid">
            <div className="hero__copy">
              <p className="hero__club-line" data-reveal>
                <MapPin size={15} aria-hidden /> 28 Rue Oberkampf, Paris · Open 06:00–22:30
              </p>
              <h1 data-reveal>Your training week, in one clear place.</h1>
              <p className="lede" data-reveal>
                Compare memberships, reserve small-group classes, and check live gym floor
                occupancy before you leave home. SalleFit connects your training routine with our
                front desk.
              </p>
              <div className="hero__actions" data-reveal>
                <Link to="/register" className="btn btn--primary btn--lg">
                  Join SalleFit
                  <ArrowRight size={18} aria-hidden />
                </Link>
                <Link to="/login" className="btn btn--secondary btn--lg">
                  Member sign in
                </Link>
              </div>
              <p className="hero__note" data-reveal>
                <ShieldCheck size={17} aria-hidden />
                No hidden lock-in. Manage your plan and bookings directly online.
              </p>
            </div>

            <div className="hero-visual" data-reveal>
              <div className="hero-photo-frame">
                <img
                  src={heroClubImg}
                  alt="SalleFit main training floor with oak parquet, arched windows, and strength racks"
                />
              </div>

              <div className="hero-panel">
                <div className="hero-panel__head">
                  <span>Live floor status</span>
                  <Badge tone={level === 'quiet' ? 'success' : level === 'full' ? 'danger' : 'warning'}>
                    {crowd.label}
                  </Badge>
                </div>

                <div className="hero-occ">
                  <div className="hero-occ__number">
                    <strong>{occupancy.count}</strong>
                    <span>/ {occupancy.capacity}</span>
                    <p>members currently training</p>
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
                      <span>Next group session</span>
                      <strong>{nextClass.name}</strong>
                      <p>
                        {formatTimeRange(nextClass.startTime, nextClass.durationMin)} · {nextClass.room}
                      </p>
                    </div>
                    <Badge tone={remaining <= 2 ? 'warning' : 'success'}>
                      {remaining > 0 ? `${remaining} left` : 'Full'}
                    </Badge>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="modules">
          <div className="container">
            <div className="section-head">
              <h2>Built around how you actually train.</h2>
              <p>
                Strength floor, coached studio sessions, and transparent front-desk billing in one
                quiet club portal.
              </p>
            </div>

            <div className="bento-grid">
              <SpotlightCard className="bento-card--wide bento-studio">
                <div className="bento-studio__media">
                  <img
                    src={studioClassesImg}
                    alt="SalleFit studio room with mats, kettlebells, and natural daylight"
                  />
                </div>
                <div className="bento-studio__body">
                  <div className="module__top">
                    <span className="module__icon">
                      <CalendarDays size={20} aria-hidden />
                    </span>
                    <span className="module__meta">Studio 1 & 2</span>
                  </div>
                  <h3>Coached studio classes</h3>
                  <p>
                    Small-group Yoga, Spinning, HIIT, and Pilates led by our resident coaches.
                    Live seat counts stay accurate down to the last mat.
                  </p>
                  <ul className="check-list">
                    <li>Instant spot confirmation and easy cancellation</li>
                    <li>10 to 16 spots per session for real coaching</li>
                  </ul>
                </div>
              </SpotlightCard>

              <SpotlightCard className="bento-card bento-card--narrow">
                <div className="module__top">
                  <span className="module__icon">
                    <Clock size={20} aria-hidden />
                  </span>
                  <span className="module__meta">This week</span>
                </div>
                <h3>Upcoming sessions</h3>
                <div className="bento-mini-schedule">
                  {previewClasses.map((session) => {
                    const left = Math.max(0, session.capacity - session.booked)
                    return (
                      <div key={session.id} className="bento-mini-row">
                        <div>
                          <strong>{session.name}</strong>
                          <span>
                            {formatClassDate(session.date)} · {session.startTime} · {session.instructor}
                          </span>
                        </div>
                        <Badge tone={left === 0 ? 'danger' : left <= 2 ? 'warning' : 'success'}>
                          {left === 0 ? 'Full' : `${left} open`}
                        </Badge>
                      </div>
                    )
                  })}
                </div>
              </SpotlightCard>

              <SpotlightCard className="bento-card bento-card--narrow">
                <div className="module__top">
                  <span className="module__icon">
                    <Gauge size={20} aria-hidden />
                  </span>
                  <span className="module__meta">Rue Oberkampf</span>
                </div>
                <h3>Floor capacity and hours</h3>
                <p>
                  Our front desk updates the training floor count throughout the day so you can
                  choose quiet hours for heavy lifts or steady evening sessions.
                </p>
                <div className="club-hours">
                  <div>
                    <span>Mon – Fri</span>
                    <strong>06:00 – 22:30</strong>
                  </div>
                  <div>
                    <span>Sat – Sun</span>
                    <strong>08:00 – 20:00</strong>
                  </div>
                </div>
              </SpotlightCard>

              <SpotlightCard className="bento-card bento-card--wide">
                <div className="module__top">
                  <span className="module__icon">
                    <CreditCard size={20} aria-hidden />
                  </span>
                  <span className="module__meta">Memberships</span>
                </div>
                <h3>Clear plans without surprises</h3>
                <p>
                  Compare access levels, send a membership request from your account, and follow
                  approval and billing status with the front desk.
                </p>
                <div className="bento-pricing">
                  {plans.map((plan) => (
                    <div
                      key={plan.id}
                      className={`bento-tier${plan.featured ? ' bento-tier--featured' : ''}`}
                    >
                      <span>{plan.name}</span>
                      <strong>{formatMoney(plan.price)}</strong>
                      <small>per {plan.billing}</small>
                    </div>
                  ))}
                </div>
              </SpotlightCard>
            </div>
          </div>
        </section>

        <section className="section section--journey" id="journey">
          <div className="container journey">
            <div className="journey__intro">
              <h2>From signup to your first class in three steps.</h2>
              <p>
                Create your member profile in a minute, pick the plan that matches your routine,
                and reserve your first session right away.
              </p>
              <Link to="/register" className="text-link">
                Create your account <ArrowRight size={16} aria-hidden />
              </Link>
            </div>

            <ol className="steps">
              <li>
                <span className="steps__num">1</span>
                <div>
                  <h3>Choose a membership</h3>
                  <p>
                    Compare Basic, Premium, and Annual access, then submit your plan request to the
                    club desk.
                  </p>
                </div>
              </li>
              <li>
                <span className="steps__num">2</span>
                <div>
                  <h3>Get verified at reception</h3>
                  <p>
                    Staff approve your request and record your payment status cleanly inside your
                    member profile.
                  </p>
                </div>
              </li>
              <li>
                <span className="steps__num">3</span>
                <div>
                  <h3>Book and train</h3>
                  <p>
                    Reserve spots in upcoming classes, cancel anytime if plans change, and check the
                    floor headcount before arriving.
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
                Our reception and coaching team share one workspace to approve new memberships,
                settle pending payments, update floor headcount, and track class attendance.
              </p>
              <ul className="check-list check-list--light">
                <li>Pending membership requests and payments sorted by priority</li>
                <li>Instant floor headcount updates synced to member screens</li>
                <li>Live roster across every studio session</li>
              </ul>
              <Link to="/login" className="btn btn--light btn--lg">
                Staff sign in
                <ArrowRight size={18} aria-hidden />
              </Link>
            </div>

            <div className="staff-preview" aria-label="Club operations overview">
              <div className="staff-preview__panel">
                <div className="staff-preview__head">
                  <span>Pending desk items</span>
                  <Badge tone="warning">2 due</Badge>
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
                  <span>Floor headcount</span>
                  <Badge tone="success">Current</Badge>
                </div>
                <div className="occ-preview">
                  <div>
                    <strong>{occupancy.count}</strong>
                    <span>/ {occupancy.capacity}</span>
                  </div>
                  <Meter value={occupancy.count} max={occupancy.capacity} label="Occupancy preview" />
                  <p>
                    <Users size={14} aria-hidden /> Logged by {occupancy.updatedBy} ·{' '}
                    {formatRelative(occupancy.updatedAt)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="cta">
          <div className="container cta__inner">
            <div>
              <h2>Ready for your next session?</h2>
              <p>Sign in to manage your bookings, or open a new member account today.</p>
            </div>
            <div className="cta__actions">
              <Link to="/register" className="btn btn--light btn--lg">
                Join SalleFit
              </Link>
              <Link to="/login" className="btn btn--secondary btn--lg">
                Sign in
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container site-footer__inner">
          <div>
            <Brand />
            <p>28 Rue Oberkampf, 75011 Paris · bonjour@sallefit.fr</p>
          </div>
          <div className="site-footer__links">
            <Link to="/login">Member & staff sign in</Link>
            <Link to="/register">Create account</Link>
            <a href="#modules" onClick={scrollToSection('modules')}>
              Club overview
            </a>
            <a href="#staff" onClick={scrollToSection('staff')}>
              Front desk
            </a>
          </div>
          <p className="site-footer__note">
            SalleFit Athletic Club · Open Mon–Fri 06:00–22:30, Sat–Sun 08:00–20:00.
          </p>
        </div>
      </footer>
    </div>
  )
}
