// colour for each status badge
const statusColors = {
  booked: '#1e66d0', // blue
  'in-transit': '#d9730d', // orange
  'out-for-delivery': '#7b3fb8', // purple
  delivered: '#2e7d32', // green
  cancelled: '#757575', // grey
}

// Presentational card: only shows the props it receives, never calls an API.
function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  originHub, // optional text such as "Surat Central Hub"
  onCancel,
}) {
  return (
    <div className="parcel-card">
      <div className="parcel-card-top">
        <h3>{trackingId}</h3>
        <span className="status-badge" style={{ backgroundColor: statusColors[status] }}>
          {status}
        </span>
      </div>

      {originHub && <p>From: {originHub}</p>}
      <p>Destination: {destinationCity}</p>
      <p>Weight: {weightKg} kg</p>
      <p>
        Service: {serviceType}
        {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
      </p>
      <p>Charge: ₹{charge}</p>

      {status === 'booked' && (
        <button className="cancel-button" onClick={() => onCancel(trackingId)}>
          Cancel
        </button>
      )}
    </div>
  )
}

export default ParcelCard
