import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { authClient, useSession } from '../lib/auth-client'

export default function Navbar({ cartCount }) {
  const { data: session, refresh } = useSession()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from || location.pathname

  async function handleSignOut() {
    await authClient.signOut()
    refresh()
    navigate('/')
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="brand">
          ShopEase
        </NavLink>
        <nav className="nav-links">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
            Shop
          </NavLink>
          <NavLink to="/orders" className={({ isActive }) => (isActive ? 'active' : '')}>
            My Orders
          </NavLink>
          <NavLink to="/cart" className={({ isActive }) => (isActive ? 'active' : '')}>
            Cart{cartCount > 0 ? ` (${cartCount})` : ''}
          </NavLink>
          {session ? (
            <>
              <span className="nav-user">{session.user.name}</span>
              <button type="button" className="btn btn-secondary btn-small" onClick={handleSignOut}>
                Sign Out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/sign-in" state={{ from: redirectTo }} className={({ isActive }) => (isActive ? 'active' : '')}>
                Sign In
              </NavLink>
              <NavLink to="/sign-up" state={{ from: redirectTo }} className="btn btn-primary btn-small">
                Sign Up
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
