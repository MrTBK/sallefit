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
              One account for memberships, class reservations and the occupancy check before you
              travel to the gym.
            </p>

            <form onSubmit={submit} noValidate>
              <TextField
                label="Full name"
                autoComplete="name"
                placeholder="Ada Lovelace"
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
                hint="Used to sign in. It must not already be registered."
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
              <ShieldCheck size={15} aria-hidden /> Registration creates a member account. Staff
              accounts are provisioned by the gym. Demo data stays in this browser.
            </p>
          </section>

          <aside className="auth__aside auth__aside--register" aria-labelledby="register-aside-title">
            <div>
              <h2 id="register-aside-title">What you can do next</h2>
              <p>Your account starts empty. The first step is choosing a membership plan.</p>
            </div>

            <ul className="aside-steps">
              <li>
                <span>
                  <BadgeCheck size={20} aria-hidden />
                </span>
                <div>
                  <strong>Request a plan</strong>
                  <p>Submit a subscription request and follow its status from your dashboard.</p>
                </div>
              </li>
              <li>
                <span>
                  <CalendarDays size={20} aria-hidden />
                </span>
                <div>
                  <strong>Reserve a class</strong>
                  <p>Book any group class with places remaining. Full classes stay closed.</p>
                </div>
              </li>
              <li>
                <span>
                  <Gauge size={20} aria-hidden />
                </span>
                <div>
                  <strong>Check the crowd</strong>
                  <p>See the staff-entered headcount and the time it was last updated.</p>
                </div>
              </li>
            </ul>

            <p className="auth__aside-note">
              Looking for the operations side? Use the manager demo on the sign-in page.
            </p>
          </aside>
        </div>
      </main>
    </div>
  )
}
