import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'

const API_URL = import.meta.env.VITE_API_URL

function BookParcelPage() {
  const { token } = useAuth()

  // hubs loaded from the API
  const [hubs, setHubs] = useState([])
  const [hubsLoading, setHubsLoading] = useState(true)
  const [hubsError, setHubsError] = useState('')

  // form fields
  const [originHubId, setOriginHubId] = useState('')
  const [destinationCity, setDestinationCity] = useState('')
  const [weightKg, setWeightKg] = useState('')
  const [serviceType, setServiceType] = useState('standard')

  // result of the booking request
  const [submitting, setSubmitting] = useState(false)
  const [bookingError, setBookingError] = useState('')
  const [bookedTrackingId, setBookedTrackingId] = useState('')

  // Load the hubs once when the page opens
  useEffect(() => {
    async function loadHubs() {
      try {
        const response = await fetch(`${API_URL}/hubs`)
        if (!response.ok) {
          throw new Error('Request failed')
        }
        const data = await response.json()
        setHubs(data.hubs)
      } catch (error) {
        setHubsError('Unable to load hubs. Please try again.')
      } finally {
        setHubsLoading(false)
      }
    }

    loadHubs()
  }, [])

  // Derived during render (NOT stored in state), so it always matches the inputs.
  // charge = 50 + 20 x weight, x1.5 for express, rounded to nearest rupee.
  // This is only an estimate. The server works out the real charge.
  const weight = Number(weightKg)
  const baseCharge = 50 + 20 * weight
  const estimate = weight > 0 ? Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge) : 0

  async function handleSubmit(event) {
    event.preventDefault()
    setBookingError('')
    setBookedTrackingId('')
    setSubmitting(true)

    try {
      // charge is NOT sent: the server calculates it
      const response = await fetch(`${API_URL}/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        }),
      })
      const data = await response.json()

      if (!response.ok) {
        // 400 can carry a list of messages in data.errors, otherwise use data.message
        setBookingError(data.errors ? data.errors.join(', ') : data.message)
        return
      }

      setBookedTrackingId(data.parcel.trackingId)

      // clear the form for the next booking
      setOriginHubId('')
      setDestinationCity('')
      setWeightKg('')
      setServiceType('standard')
    } catch (error) {
      setBookingError('Cannot reach the server. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Book a Parcel</h1>
          <p className="subtitle">Pick a hub, tell us where it is going and see the price as you type.</p>
        </div>
      </div>

      {hubsLoading && (
        <div className="loading-state" role="status">
          <span className="spinner" aria-hidden="true"></span>
          <span>Loading hubs…</span>
        </div>
      )}
      {hubsError && (
        <p className="alert alert-error" role="alert">
          {hubsError}
        </p>
      )}

      {!hubsLoading && !hubsError && (
        <div className="book-layout">
          <form className="card form" onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="originHub">Origin hub</label>
              <select
                id="originHub"
                value={originHubId}
                onChange={(event) => setOriginHubId(event.target.value)}
              >
                <option value="">Select a hub</option>
                {hubs.map((hub) => (
                  // a hub that is not operational is shown but cannot be chosen
                  <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
                    {hub.name} ({hub.city}){hub.isOperational ? '' : ' - not operational'}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="destinationCity">Destination city</label>
              <input
                id="destinationCity"
                type="text"
                value={destinationCity}
                onChange={(event) => setDestinationCity(event.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="weightKg">Weight (kg)</label>
              <input
                id="weightKg"
                type="number"
                min="0"
                step="any"
                value={weightKg}
                onChange={(event) => setWeightKg(event.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="serviceType">Service type</label>
              <select
                id="serviceType"
                value={serviceType}
                onChange={(event) => setServiceType(event.target.value)}
              >
                <option value="standard">standard</option>
                <option value="express">express</option>
              </select>
            </div>

            {bookingError && (
              <p className="alert alert-error" role="alert">
                {bookingError}
              </p>
            )}

            {bookedTrackingId && (
              <div className="tracking-box" role="status">
                <p className="tracking-title">Parcel booked!</p>
                <p className="tracking-label">Tracking ID</p>
                <code className="tracking-id tracking-id-large">{bookedTrackingId}</code>
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
              {submitting ? 'Booking…' : 'Book Parcel'}
            </button>
          </form>

          <aside className="card estimate-box">
            <h2>Live estimate</h2>
            <p className="estimate-line" aria-live="polite">
              Estimated charge: <strong className="estimate-amount">₹{estimate}</strong>
            </p>
            <p className="formula">
              ₹50 + ₹20 per kg. Express costs 1.5 times as much. Rounded to the nearest rupee. The
              final charge is calculated by the server.
            </p>
          </aside>
        </div>
      )}
    </div>
  )
}

export default BookParcelPage
