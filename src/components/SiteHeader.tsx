import { Link } from 'react-router-dom'
import { Brand } from './Brand'
import { scrollToSection } from '../lib/motion'

export function SiteHeader({ minimal = false }: { minimal?: boolean }) {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Brand />
        {minimal ? (
          <Link to="/" className="site-header__back">
            Back to club
          </Link>
        ) : (
          <>
            <nav className="site-nav" aria-label="SalleFit sections">
              <a href="#modules" onClick={scrollToSection('modules')}>
                Club
              </a>
              <a href="#journey" onClick={scrollToSection('journey')}>
                How it works
              </a>
              <a href="#staff" onClick={scrollToSection('staff')}>
                Front desk
              </a>
            </nav>
            <div className="site-header__actions">
              <Link to="/login" className="btn btn--ghost btn--sm">
                Sign in
              </Link>
              <Link to="/register" className="btn btn--primary btn--sm">
                Join SalleFit
              </Link>
            </div>
          </>
        )}
      </div>
    </header>
  )
}
