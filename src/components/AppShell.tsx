import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  BadgeCheck,
  CalendarDays,
  ClipboardList,
  CreditCard,
  Gauge,
  LayoutDashboard,
  LogOut,
  Menu,
  RotateCcw,
  Settings,
  Ticket,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import { Brand, BrandMark } from './Brand'
import { Avatar } from './ui'
import { ConfirmDialog } from './ConfirmDialog'
import { useApp } from '../store/AppStore'
import { useToast } from './Toast'
import { SAMPLE_MEMBER_EMAIL, SAMPLE_PASSWORD, SAMPLE_STAFF_EMAIL } from '../data/seed'
import { roleHome } from '../lib/domain'

const memberNav = [
  { to: '/member', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/member/plans', label: 'Plans', icon: CreditCard },
  { to: '/member/subscription', label: 'My membership', icon: BadgeCheck },
  { to: '/member/classes', label: 'Classes', icon: CalendarDays },
  { to: '/member/reservations', label: 'Reservations', icon: Ticket },
  { to: '/member/occupancy', label: 'Gym occupancy', icon: Gauge },
]

const staffNav = [
  { to: '/staff', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/staff/payments', label: 'Billing & requests', icon: Wallet },
  { to: '/staff/occupancy', label: 'Occupancy', icon: Users },
  { to: '/staff/reservations', label: 'Reservations', icon: ClipboardList },
]

export function AppShell() {
  const { user, actions } = useApp()
  const { push } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  if (!user) return null

  const nav = user.role === 'staff' ? staffNav : memberNav

  const logout = () => {
    actions.logout()
    push('info', 'Signed out', 'Your session has ended.')
    navigate('/')
  }

  const switchProfile = (role: 'member' | 'staff') => {
    const email = role === 'member' ? SAMPLE_MEMBER_EMAIL : SAMPLE_STAFF_EMAIL
    const result = actions.login(email, SAMPLE_PASSWORD)
    if (result.ok) {
      setSettingsOpen(false)
      push('success', `Switched to ${result.user.name}.`)
      navigate(roleHome(result.user.role), { replace: true })
    }
  }

  const restore = () => {
    actions.restoreSeed()
    setConfirmReset(false)
    setSettingsOpen(false)
    push('info', 'Club data restored', 'Initial member profiles, classes, and occupancy restored.')
    navigate('/')
  }

  return (
    <div className="app-shell">
      <div
        className={`sidebar-scrim${menuOpen ? ' is-visible' : ''}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden
      />
      <aside className={`sidebar${menuOpen ? ' is-open' : ''}`}>
        <div className="sidebar__head">
          <Brand to={user.role === 'staff' ? '/staff' : '/member'} light />
          <button className="icon-btn sidebar__close" onClick={() => setMenuOpen(false)} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <p className="sidebar__workspace">{user.role === 'staff' ? 'Front desk' : 'Member portal'}</p>

        <nav className="sidebar__nav" aria-label="Main">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}
            >
              <item.icon size={19} strokeWidth={1.9} aria-hidden />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__foot">
          <div className="sidebar__user">
            <Avatar name={user.name} size={38} />
            <div>
              <strong>{user.name}</strong>
              <span>{user.role === 'staff' ? 'Club manager' : 'Member'}</span>
            </div>
          </div>
          <button className="sidebar__action" onClick={() => setSettingsOpen(true)}>
            <Settings size={16} aria-hidden />
            Account settings
          </button>
          <button className="sidebar__action" onClick={logout}>
            <LogOut size={16} aria-hidden />
            Sign out
          </button>
        </div>
      </aside>

      <div className="app-main">
        <header className="mobile-bar">
          <button className="icon-btn" onClick={() => setMenuOpen(true)} aria-label="Open menu" aria-expanded={menuOpen}>
            <Menu size={22} />
          </button>
          <span className="mobile-bar__brand">
            <BrandMark size={28} />
            <span>SalleFit</span>
          </span>
          <Avatar name={user.name} size={32} />
        </header>
        <main className="app-content">
          <Outlet />
        </main>
        <footer className="app-footer">
          <span>SalleFit · 28 Rue Oberkampf, Paris</span>
          <Link to="/">Club home</Link>
        </footer>
      </div>

      {settingsOpen ? (
        <div className="modal-backdrop" onClick={() => setSettingsOpen(false)}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="settings-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="settings-title">Account & workspace settings</h2>
            <p>
              Signed in as <strong>{user.name}</strong> ({user.email}).
            </p>

            <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>
                Switch sample profile
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  style={{ flex: 1 }}
                  onClick={() => switchProfile('member')}
                >
                  Member view
                </button>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  style={{ flex: 1 }}
                  onClick={() => switchProfile('staff')}
                >
                  Staff view
                </button>
              </div>
            </div>

            <div
              style={{
                marginTop: 18,
                paddingTop: 16,
                borderTop: '1px solid var(--line)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => setConfirmReset(true)}
              >
                <RotateCcw size={15} aria-hidden />
                Restore initial club data
              </button>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => setSettingsOpen(false)}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirmReset}
        title="Restore initial club data?"
        body="This clears bookings, new member profiles, and occupancy changes saved in this browser and restores the starting club state."
        confirmLabel="Restore data"
        onConfirm={restore}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  )
}
