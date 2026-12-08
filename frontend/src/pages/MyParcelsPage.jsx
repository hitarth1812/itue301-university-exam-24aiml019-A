import { useState } from 'react'
import ParcelCard from '../components/ParcelCard.jsx'

// TEMP: replaced in Task 2 (parcels will come from the API)
const sampleParcels = [
  { trackingId: 'SP1001', destinationCity: 'Mumbai', weightKg: 1, serviceType: 'standard', status: 'booked', charge: 70 },
  { trackingId: 'SP1002', destinationCity: 'Delhi', weightKg: 2, serviceType: 'express', status: 'booked', charge: 135 },
  { trackingId: 'SP1003', destinationCity: 'Pune', weightKg: 3, serviceType: 'standard', status: 'in-transit', charge: 110 },
  { trackingId: 'SP1004', destinationCity: 'Chennai', weightKg: 1.5, serviceType: 'express', status: 'out-for-delivery', charge: 120 },
  { trackingId: 'SP1005', destinationCity: 'Kolkata', weightKg: 5, serviceType: 'standard', status: 'delivered', charge: 150 },
  { trackingId: 'SP1006', destinationCity: 'Jaipur', weightKg: 2, serviceType: 'standard', status: 'cancelled', charge: 90 },
]

function MyParcelsPage() {
  const [parcels, setParcels] = useState(sampleParcels)

  // TEMP: replaced in Task 2 (will call the cancel API). For now only local state changes.
  function handleCancel(trackingId) {
    setParcels(
      parcels.map((parcel) =>
        parcel.trackingId === trackingId ? { ...parcel, status: 'cancelled' } : parcel
      )
    )
  }

  return (
    <div className="page">
      <h1>My Parcels</h1>

      {parcels.length === 0 && <p>No parcels yet.</p>}

      <div className="parcel-list">
        {parcels.map((parcel) => (
          <ParcelCard
            key={parcel.trackingId}
            trackingId={parcel.trackingId}
            destinationCity={parcel.destinationCity}
            weightKg={parcel.weightKg}
            serviceType={parcel.serviceType}
            status={parcel.status}
            charge={parcel.charge}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </div>
  )
}

export default MyParcelsPage
