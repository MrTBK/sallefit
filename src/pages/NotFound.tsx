import { Link } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'
import { BrandMark } from '../components/Brand'
import { useApp } from '../store/AppStore'
import { roleHome } from '../lib/domain'

export function NotFound() {
  const { user } = useApp()

  return (
    <div className="notfound">
      <div className="notfound__brand">
        <BrandMark size={38} />
        <span>SalleFit</span>
      </div>
      <p className="notfound__code">404</p>
      <h1>This page is not on the floor plan.</h1>
      <p>The address does not match a SalleFit screen. Use one of the routes below.</p>
      <div className="notfound__actions">
        <Link to="/" className="btn btn--primary">
          <ArrowLeft size={17} aria-hidden />
          Back to home
        </Link>
        {user ? (
          <Link to={roleHome(user.role)} className="btn btn--secondary">
            <Compass size={17} aria-hidden />
            My dashboard
          </Link>
        ) : (
          <Link to="/login" className="btn btn--secondary">
            Sign in
          </Link>
        )}
      </div>
    </div>
  )
}
