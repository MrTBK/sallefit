import { Link, useLocation } from 'react-router-dom'
import { Brand } from './Brand'

export function SiteHeader({ minimal = false }: { minimal?: boolean }) {
  const { pathname } = useLocation()
  const isLanding = pathname === '/'

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Brand />
        {minimal ? (
          <Link to="/" className="site-header__back">
            Back to home
          </Link>
        ) : (
          <>
            <nav className="site-nav" aria-label="SalleFit sections">
              <a href="#modules">Modules</a>
              <a href="#journey">Member journey</a>
              <a href="#staff">For staff</a>
            </nav>
            <div className="site-header__actions">
              <Link to="/login" className="btn btn--ghost btn--sm">
                Sign in
              </Link>
              <Link to="/register" className="btn btn--primary btn--sm">
                Create account
              </Link>
            </div>
          </>
        )}
        {minimal && isLanding ? null : null}
      </div>
    </header>
  )
}
