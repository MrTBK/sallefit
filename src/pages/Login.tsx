import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Gauge,
  KeyRound,
  MapPin,
  ShieldCheck,
  Wallet,
} from 'lucide-react'
import { SiteHeader } from '../components/SiteHeader'
import { Avatar, TextField } from '../components/ui'
import { useApp } from '../store/AppStore'
import { useToast } from '../components/Toast'
import { SAMPLE_MEMBER_EMAIL, SAMPLE_PASSWORD, SAMPLE_STAFF_EMAIL } from '../data/seed'
import { roleHome } from '../lib/domain'

interface FieldErrors {
  email?: string
  password?: string
}

export function Login() {
  const { actions } = useApp()
  const { push } = useToast()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState('')
  const [showSample, setShowSample] = useState(false)

  const next = params.get('next')

  const finish = (role: 'member' | 'staff') => {
    const destination = next && next.startsWith(`/${role}`) ? next : roleHome(role)
    navigate(destination, { replace: true })
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const nextErrors: FieldErrors = {}
    if (!email.trim()) nextErrors.email = 'Enter your email address.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.'
    }
    if (!password) nextErrors.password = 'Enter your password.'

    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length > 0) return

    const result = actions.login(email, password)
    if (!result.ok) {
      setFormError(result.error)
      return
    }
    push('success', `Welcome back, ${result.user.name.split(' ')[0]}.`)
    finish(result.user.role)
  }

  const quickSignIn = (account: 'member' | 'staff') => {
    const address = account === 'member' ? SAMPLE_MEMBER_EMAIL : SAMPLE_STAFF_EMAIL
    const result = actions.login(address, SAMPLE_PASSWORD)
    if (!result.ok) {
      setFormError(result.error)
      return
    }
    push('success', `Signed in as ${result.user.name}.`)
    finish(result.user.role)
  }

  return (
    <div className="site auth-site">
      <SiteHeader minimal />

      <main className="auth">
        <div className="container auth__grid">
          <section className="auth__form" aria-labelledby="login-title">
            <h1 id="login-title">Welcome back.</h1>
            <p className="auth__lede">
              Sign in to manage your membership, reserve studio classes, and check live gym floor
              occupancy.
            </p>

            {formError ? (
              <div className="alert alert--error" role="alert">
                {formError}
              </div>
            ) : null}

            <form onSubmit={submit} noValidate>
              <TextField
                label="Email address"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={errors.email}
              />
              <TextField
                label="Password"
                type="password"
                autoComplete="current-password"
                placeholder="Your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={errors.password}
              />
              <button type="submit" className="btn btn--primary btn--block btn--lg">
                Sign in
                <ArrowRight size={18} aria-hidden />
              </button>
            </form>

            <p className="auth__switch">
              New to SalleFit? <Link to="/register">Create a member account</Link>
            </p>

            <div className="sample-switcher">
              <button
                type="button"
                className="sample-toggle"
                aria-expanded={showSample}
                onClick={() => setShowSample((v) => !v)}
              >
                <KeyRound size={14} aria-hidden />
                Sample accounts
                {showSample ? <ChevronUp size={14} aria-hidden /> : <ChevronDown size={14} aria-hidden />}
              </button>

              {showSample ? (
                <div className="sample-drawer">
                  <p className="sample-drawer__hint">
                    Switch directly into a pre-populated member or front-desk profile:
                  </p>
                  <div className="sample-drawer__list">
                    <button
                      type="button"
                      className="sample-btn"
                      data-sample-role="member"
                      onClick={() => quickSignIn('member')}
                    >
                      <Avatar name="Camille Martin" size={34} />
                      <span>
                        <strong>Camille Martin</strong>
                        <span>Member · Premium</span>
                      </span>
                    </button>
                    <button
                      type="button"
                      className="sample-btn"
                      data-sample-role="staff"
                      onClick={() => quickSignIn('staff')}
                    >
                      <Avatar name="Thomas Bernard" size={34} />
                      <span>
                        <strong>Thomas Bernard</strong>
                        <span>Staff · Front desk</span>
                      </span>
                    </button>
                  </div>
                  <div className="sample-drawer__creds">
                    <code>{SAMPLE_MEMBER_EMAIL}</code>
                    <code>{SAMPLE_STAFF_EMAIL}</code>
                    <code>{SAMPLE_PASSWORD}</code>
                  </div>
                </div>
              ) : null}
            </div>

            <p className="auth__fineprint">
              <ShieldCheck size={15} aria-hidden /> Need help accessing your account? Ask at
              reception or email bonjour@sallefit.fr.
            </p>
          </section>

          <aside className="auth__aside" aria-labelledby="club-info-title">
            <div>
              <h2 id="club-info-title">SalleFit Member Portal</h2>
              <p>
                Everything linked to your Rue Oberkampf membership in one place, synced with the
                front desk.
              </p>
            </div>

            <ul className="aside-steps">
              <li>
                <span>
                  <CalendarDays size={20} aria-hidden />
                </span>
                <div>
                  <strong>Group class reservations</strong>
                  <p>Book or cancel Yoga, Spinning, HIIT, and Pilates spots with live availability.</p>
                </div>
              </li>
              <li>
                <span>
                  <Gauge size={20} aria-hidden />
                </span>
                <div>
                  <strong>Live floor occupancy</strong>
                  <p>See how busy the strength floor is before heading over.</p>
                </div>
              </li>
              <li>
                <span>
                  <Wallet size={20} aria-hidden />
                </span>
                <div>
                  <strong>Membership & front desk</strong>
                  <p>Track subscription approvals and billing records with reception.</p>
                </div>
              </li>
            </ul>

            <p className="auth__aside-note">
              <MapPin size={14} aria-hidden style={{ verticalAlign: 'text-bottom', marginRight: 5 }} />
              28 Rue Oberkampf, 75011 Paris · Mon–Fri 06:00–22:30
            </p>
          </aside>
        </div>
      </main>
    </div>
  )
}
