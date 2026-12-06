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
  { to: '/staff/payments', label: 'Payments', icon: Wallet },
  { to: '/staff/occupancy', label: 'Occupancy', icon: Users },
  { to: '/staff/reservations', label: 'Reservations', icon: ClipboardList },
]

export function AppShell() {
  const { user, actions } = useApp()
  const { push } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  if (!user) return null

  const nav = user.role === 'staff' ? staffNav : memberNav

  const logout = () => {
    actions.logout()
    push('info', 'Signed out', 'Your demo data is still saved on this device.')
    navigate('/')
  }

  const reset = () => {
    actions.resetDemo()
    setConfirmReset(false)
    push('info', 'Demo data reset', 'Seed accounts, classes, payments and occupancy restored.')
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

        <p className="sidebar__workspace">{user.role === 'staff' ? 'Staff workspace' : 'Member workspace'}</p>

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
              <span>{user.role === 'staff' ? 'Manager / staff' : 'Member'}</span>
            </div>
          </div>
          <button className="sidebar__action" onClick={logout}>
            <LogOut size={17} aria-hidden />
            Sign out
          </button>
          <button className="sidebar__action sidebar__action--quiet" onClick={() => setConfirmReset(true)}>
            <RotateCcw size={16} aria-hidden />
            Reset demo data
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
          <span>SalleFit prototype · demonstration data only</span>
          <Link to="/">About SalleFit</Link>
        </footer>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Reset the demo?"
        body="This clears every account, reservation, request and occupancy update you created in this browser, then restores the seed data."
        confirmLabel="Reset demo data"
        onConfirm={reset}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  )
}
