// Checks the POST /parcels body before we touch the database
function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body || {}

  if (typeof destinationCity !== 'string' || destinationCity.trim() === '') {
    return res.status(400).json({ success: false, message: 'destinationCity is required.' })
  }

  if (typeof weightKg !== 'number' || !Number.isFinite(weightKg)) {
    return res.status(400).json({ success: false, message: 'weightKg must be a number.' })
  }

  // serviceType is optional (defaults to standard) but must be allowed if sent
  if (serviceType !== undefined && !['standard', 'express'].includes(serviceType)) {
    return res.status(400).json({ success: false, message: 'serviceType must be standard or express.' })
  }

  next()
}

module.exports = validateParcel
