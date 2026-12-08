import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ParcelCard from '../components/ParcelCard.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const API_URL = import.meta.env.VITE_API_URL

const statusOptions = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled']

function MyParcelsPage() {
  const { token, logout } = useAuth()
  const navigate = useNavigate()

  const [parcels, setParcels] = useState([]) // the FULL list from the API
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancelError, setCancelError] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  // Runs once when the page opens (and again only if the token changes)
  useEffect(() => {
    async function loadParcels() {
      try {
        const response = await fetch(`${API_URL}/parcels/my`, {
          headers: { Authorization: `Bearer ${token}` },
        })

        // token is wrong or expired: log out and go to the login page
        if (response.status === 401) {
          logout()
          navigate('/')
          return
        }

        if (!response.ok) {
          throw new Error('Request failed')
        }

        const data = await response.json()
        setParcels(data.parcels)
      } catch (err) {
        setError('Unable to load your parcels. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    loadParcels()
  }, [token])

  // The card gives us the trackingId, but the API route needs the Mongo _id.
  // So we first find the parcel with that trackingId and then use its _id.
  async function handleCancel(trackingId) {
    setCancelError('')
    const parcel = parcels.find((item) => item.trackingId === trackingId)

    try {
      const response = await fetch(`${API_URL}/parcels/${parcel._id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.status === 401) {
        logout()
        navigate('/')
        return
      }

      const data = await response.json()

      if (!response.ok) {
        setCancelError(data.message || 'Could not cancel the parcel.')
        return
      }

      // replace ONLY the cancelled parcel with the updated one from the API (no re-fetch)
      setParcels(parcels.map((item) => (item.trackingId === trackingId ? data.parcel : item)))
    } catch (err) {
      setCancelError('Could not cancel the parcel. Please try again.')
    }
  }

  // Filtering happens here while rendering. It does not call the API.
  const visibleParcels = parcels.filter(
    (parcel) => statusFilter === 'All' || parcel.status === statusFilter
  )

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>My Parcels</h1>
          {!loading && !error && (
            <p className="subtitle">
              Showing {visibleParcels.length} of {parcels.length} parcels
            </p>
          )}
        </div>

        {!loading && !error && (
          <div className="filter-bar">
            <label htmlFor="statusFilter">Filter by status</label>
            <select
              id="statusFilter"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              {statusOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {loading && (
        <div className="loading-state" role="status">
          <span className="spinner" aria-hidden="true"></span>
          <span>Loading your parcels…</span>
        </div>
      )}

      {error && (
        <p className="alert alert-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && (
        <>
          {cancelError && (
            <p className="alert alert-error" role="alert">
              {cancelError}
            </p>
          )}

          {parcels.length === 0 && (
            <div className="empty-state">
              <p>You have no parcels yet.</p>
              <Link to="/book" className="btn btn-primary">
                Book a parcel
              </Link>
            </div>
          )}
          {parcels.length > 0 && visibleParcels.length === 0 && (
            <div className="empty-state">
              <p>No parcels with this status.</p>
            </div>
          )}

          <div className="parcel-list">
            {visibleParcels.map((parcel) => (
              <ParcelCard
                key={parcel._id}
                trackingId={parcel.trackingId}
                destinationCity={parcel.destinationCity}
                weightKg={parcel.weightKg}
                serviceType={parcel.serviceType}
                status={parcel.status}
                charge={parcel.charge}
                originHub={parcel.originHubId ? parcel.originHubId.name : ''}
                onCancel={handleCancel}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default MyParcelsPage
