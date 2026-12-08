import { useState } from 'react'

function BookParcelPage() {
  const [originHub, setOriginHub] = useState('')
  const [destinationCity, setDestinationCity] = useState('')
  const [weightKg, setWeightKg] = useState('')
  const [serviceType, setServiceType] = useState('standard')

  // Derived during render (NOT stored in state), so it always matches the inputs.
  // charge = 50 + 20 x weight, x1.5 for express, rounded to nearest rupee.
  const weight = Number(weightKg)
  const baseCharge = 50 + 20 * weight
  const estimate = weight > 0 ? Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge) : 0

  function handleSubmit(event) {
    event.preventDefault()
    // does nothing yet - the API call is added in Task 2
  }

  return (
    <div className="page">
      <h1>Book a Parcel</h1>

      <form className="form" onSubmit={handleSubmit}>
        <label htmlFor="originHub">Origin hub</label>
        {/* TEMP: replaced in Task 2 - hubs will be loaded from the API */}
        <select id="originHub" value={originHub} onChange={(event) => setOriginHub(event.target.value)}>
          <option value="">Select a hub</option>
          <option value="hub-1">Placeholder hub 1</option>
          <option value="hub-2">Placeholder hub 2</option>
        </select>

        <label htmlFor="destinationCity">Destination city</label>
        <input
          id="destinationCity"
          type="text"
          value={destinationCity}
          onChange={(event) => setDestinationCity(event.target.value)}
        />

        <label htmlFor="weightKg">Weight (kg)</label>
        <input
          id="weightKg"
          type="number"
          min="0"
          step="any"
          value={weightKg}
          onChange={(event) => setWeightKg(event.target.value)}
        />

        <label htmlFor="serviceType">Service type</label>
        <select id="serviceType" value={serviceType} onChange={(event) => setServiceType(event.target.value)}>
          <option value="standard">standard</option>
          <option value="express">express</option>
        </select>

        <p className="estimate">Estimated charge: ₹{estimate}</p>

        <button type="submit">Book Parcel</button>
      </form>
    </div>
  )
}

export default BookParcelPage
