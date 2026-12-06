import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, CalendarDays, Gauge, ShieldCheck, Wallet } from 'lucide-react'
import { SiteHeader } from '../components/SiteHeader'
import { Avatar, TextField } from '../components/ui'
import { useApp } from '../store/AppStore'
import { useToast } from '../components/Toast'
import { DEMO_MEMBER_EMAIL, DEMO_PASSWORD, DEMO_STAFF_EMAIL } from '../data/seed'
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

  const demo = (account: 'member' | 'staff') => {
    const address = account === 'member' ? DEMO_MEMBER_EMAIL : DEMO_STAFF_EMAIL
    const result = actions.login(address, DEMO_PASSWORD)
    if (!result.ok) {
      setFormError(result.error)
      return
    }
    push('success', `Signed in as ${result.user.name}.`, 'Seeded demo account.')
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
              Sign in to your member account, or open the staff workspace with the manager demo.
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
            <p className="auth__fineprint">
              <ShieldCheck size={15} aria-hidden /> This prototype stores accounts in your browser
              only. Do not enter a real password.
            </p>
          </section>

          <aside className="auth__aside" aria-labelledby="demo-title">
            <div>
              <h2 id="demo-title">Demo access</h2>
              <p>Two seeded accounts, one click each. Both open with realistic data already in place.</p>
            </div>

            <button className="demo-card" onClick={() => demo('member')}>
              <Avatar name="Camille Martin" size={44} />
              <span className="demo-card__copy">
                <span className="demo-card__role">Member</span>
                <strong>Camille Martin</strong>
                <span>Active Premium plan, one class booked</span>
              </span>
              <span className="demo-card__go">
                <ArrowRight size={17} aria-hidden />
              </span>
            </button>

            <button className="demo-card" onClick={() => demo('staff')}>
              <Avatar name="Thomas Bernard" size={44} />
              <span className="demo-card__copy">
                <span className="demo-card__role">Manager / staff</span>
                <strong>Thomas Bernard</strong>
                <span>Payments, occupancy and reservations</span>
              </span>
              <span className="demo-card__go">
                <ArrowRight size={17} aria-hidden />
              </span>
            </button>

            <div className="credentials">
              <p>Manual sign-in details</p>
              <div>
                <code>{DEMO_MEMBER_EMAIL}</code>
                <code>{DEMO_STAFF_EMAIL}</code>
                <code>{DEMO_PASSWORD}</code>
              </div>
            </div>

            <ul className="aside-points">
              <li>
                <CalendarDays size={17} aria-hidden /> Reserve a class with live capacity
              </li>
              <li>
                <Gauge size={17} aria-hidden /> See occupancy update in both views
              </li>
              <li>
                <Wallet size={17} aria-hidden /> Filter recorded payments by status
              </li>
            </ul>
          </aside>
        </div>
      </main>
    </div>
  )
}
