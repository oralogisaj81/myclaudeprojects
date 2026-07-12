import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { authClient, useSession } from '../lib/auth-client'

export default function SignInPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { refresh } = useSession()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const redirectTo = location.state?.from || '/'

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await authClient.signIn({ email: form.email.trim(), password: form.password })
      refresh()
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(err.message)
      setSubmitting(false)
    }
  }

  return (
    <div className="page">
      <div className="auth-card">
        <h1>Sign In</h1>
        <p className="subtitle">Sign in to check out and manage your orders.</p>

        <form onSubmit={handleSubmit} className="form-fields">
          <label>
            Email
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
            />
          </label>

          {error && <p className="form-error">{error}</p>}

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/sign-up" state={{ from: redirectTo }}>Sign up</Link>
        </p>
      </div>
    </div>
  )
}
