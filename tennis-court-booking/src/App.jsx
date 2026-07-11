import { useState } from 'react'
import CourtList from './components/CourtList'
import CourtDetail from './components/CourtDetail'
import MyBookings from './components/MyBookings'
import AuthScreen from './components/AuthScreen'
import { useCourts } from './hooks/useCourts'
import { useBookings } from './hooks/useBookings'
import { useSession, signOut } from './lib/authClient'
import './App.css'

function App() {
  const { data: session, isPending: sessionPending } = useSession()
  const [tab, setTab] = useState('courts')
  const [selectedCourtId, setSelectedCourtId] = useState(null)
  const { courts, loading: courtsLoading, error: courtsError } = useCourts()
  const { bookings, addBooking, cancelBooking } = useBookings()

  if (sessionPending) {
    return <p className="status-message">Loading…</p>
  }

  if (!session) {
    return <AuthScreen />
  }

  const selectedCourt = courts.find((c) => c.id === selectedCourtId)
  const myBookings = bookings.filter((b) => b.userId === session.user.id)

  function goToTab(nextTab) {
    setTab(nextTab)
    setSelectedCourtId(null)
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>🎾 CourtSide</h1>
        <div className="app-header__right">
          <nav className="tabs">
            <button
              className={`tab ${tab === 'courts' ? 'tab--active' : ''}`}
              onClick={() => goToTab('courts')}
            >
              Courts
            </button>
            <button
              className={`tab ${tab === 'bookings' ? 'tab--active' : ''}`}
              onClick={() => goToTab('bookings')}
            >
              My Bookings
              {myBookings.length > 0 && <span className="tab__count">{myBookings.length}</span>}
            </button>
          </nav>
          <div className="user-menu">
            <span className="user-menu__name">{session.user.name}</span>
            <button className="btn btn--secondary" onClick={() => signOut()}>
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="app-main">
        {tab === 'courts' &&
          (selectedCourt ? (
            <CourtDetail
              court={selectedCourt}
              bookings={bookings}
              onBook={addBooking}
              onBack={() => setSelectedCourtId(null)}
            />
          ) : courtsLoading ? (
            <p className="status-message">Loading courts…</p>
          ) : courtsError ? (
            <p className="status-message status-message--error">
              Couldn't load courts: {courtsError}
            </p>
          ) : (
            <CourtList courts={courts} onSelect={setSelectedCourtId} />
          ))}

        {tab === 'bookings' && <MyBookings bookings={myBookings} onCancel={cancelBooking} />}
      </main>
    </div>
  )
}

export default App
