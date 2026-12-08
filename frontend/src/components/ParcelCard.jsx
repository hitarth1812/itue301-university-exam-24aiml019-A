// Colour for each status pill: a light background and a dark text of the same colour family.
// (These pairs are listed in DESIGN.md and meet AA text contrast.)
const statusColors = {
  booked: { background: '#DBEAFE', color: '#1E40AF' }, // blue
  'in-transit': { background: '#FFEDD5', color: '#9A3412' }, // orange
  'out-for-delivery': { background: '#EDE9FE', color: '#5B21B6' }, // purple
  delivered: { background: '#DCFCE7', color: '#166534' }, // green
  cancelled: { background: '#E5E7EB', color: '#374151' }, // grey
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
  const colors = statusColors[status]

  return (
    <article className="parcel-card">
      <div className="parcel-card-top">
        <h3 className="tracking-id">{trackingId}</h3>
        {/* the pill shows the status as text too, so colour is never the only clue */}
        <span
          className="status-pill"
          style={{ backgroundColor: colors.background, color: colors.color }}
        >
          <span className="status-dot" aria-hidden="true"></span>
          {status}
        </span>
      </div>

      <dl className="parcel-rows">
        {originHub && (
          <div className="row">
            <dt>From</dt>
            <dd>{originHub}</dd>
          </div>
        )}
        <div className="row">
          <dt>Destination</dt>
          <dd>{destinationCity}</dd>
        </div>
        <div className="row">
          <dt>Weight</dt>
          <dd>{weightKg} kg</dd>
        </div>
        <div className="row">
          <dt>Service</dt>
          <dd>
            {serviceType}
            {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
          </dd>
        </div>
      </dl>

      <div className="parcel-card-bottom">
        <p className="charge">
          Charge <strong>₹{charge}</strong>
        </p>
        {status === 'booked' && (
          <button
            type="button"
            className="btn btn-danger-outline btn-sm"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        )}
      </div>
    </article>
  )
}

export default ParcelCard
