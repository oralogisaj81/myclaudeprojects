import { NavLink, useNavigate } from 'react-router-dom'
import { signOut, useSession } from '../lib/auth-client'

export default function Navbar() {
  const { data: session } = useSession()
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate('/')
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="brand">
          MediBook
        </NavLink>
        <nav className="nav-links">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
            Find Doctors
          </NavLink>
          <NavLink to="/appointments" className={({ isActive }) => (isActive ? 'active' : '')}>
            My Appointments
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
              <NavLink to="/sign-in" className={({ isActive }) => (isActive ? 'active' : '')}>
                Sign In
              </NavLink>
              <NavLink to="/sign-up" className="btn btn-primary btn-small">
                Sign Up
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
