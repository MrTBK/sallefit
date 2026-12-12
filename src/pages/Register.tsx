import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, BadgeCheck, CalendarDays, Gauge, ShieldCheck } from 'lucide-react'
import { SiteHeader } from '../components/SiteHeader'
import { TextField } from '../components/ui'
import { useApp } from '../store/AppStore'
import { useToast } from '../components/Toast'
import type { RegistrationErrors } from '../lib/domain'

export function Register() {
  const { actions } = useApp()
  const { push } = useToast()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<RegistrationErrors>({})

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const result = actions.register({ name, email, password })
    if (!result.ok) {
      setErrors(result.errors)
      return
    }
    setErrors({})
    push('success', 'Account created.', 'You are signed in as a member.')
    navigate('/member/plans')
  }

  return (
    <div className="site auth-site">
      <SiteHeader minimal />

      <main className="auth">
        <div className="container auth__grid">
          <section className="auth__form" aria-labelledby="register-title">
            <h1 id="register-title">Create your member account.</h1>
            <p className="auth__lede">
              One account for memberships, studio class bookings, and checking gym floor occupancy
              before you arrive.
            </p>

            <form onSubmit={submit} noValidate>
              <TextField
                label="Full name"
                autoComplete="name"
                placeholder="Camille Martin"
                value={name}
                onChange={(e) => setName(e.target.value)}
                error={errors.name}
              />
              <TextField
                label="Email address"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={errors.email}
                hint="Used to sign in and manage your reservations."
              />
              <TextField
                label="Password"
                type="password"
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={errors.password}
                hint="At least 8 characters."
              />
              <button type="submit" className="btn btn--primary btn--block btn--lg">
                Create account
                <ArrowRight size={18} aria-hidden />
              </button>
            </form>

            <p className="auth__switch">
              Already have an account? <Link to="/login">Sign in</Link>
            </p>
            <p className="auth__fineprint">
              <ShieldCheck size={15} aria-hidden /> New signups create a member profile. Club staff
              accounts are provisioned by management.
            </p>
          </section>

          <aside className="auth__aside auth__aside--register" aria-labelledby="register-aside-title">
            <div>
              <h2 id="register-aside-title">What happens next</h2>
              <p>Once registered, you can select your membership tier and start booking.</p>
            </div>

            <ul className="aside-steps">
              <li>
                <span>
                  <BadgeCheck size={20} aria-hidden />
                </span>
                <div>
                  <strong>Request a plan</strong>
                  <p>Pick Basic, Premium, or Annual and track reception approval from your dashboard.</p>
                </div>
              </li>
              <li>
                <span>
                  <CalendarDays size={20} aria-hidden />
                </span>
                <div>
                  <strong>Reserve classes</strong>
                  <p>Book open places across Yoga, Spinning, HIIT, and Pilates sessions.</p>
                </div>
              </li>
              <li>
                <span>
                  <Gauge size={20} aria-hidden />
                </span>
                <div>
                  <strong>Check floor occupancy</strong>
                  <p>See live headcount logged by our team before leaving for the club.</p>
                </div>
              </li>
            </ul>

            <p className="auth__aside-note">
              Looking for staff operations? <Link to="/login" style={{ color: '#8fe9d4', textDecoration: 'underline' }}>Sign in here</Link>.
            </p>
          </aside>
        </div>
      </main>
    </div>
  )
}
