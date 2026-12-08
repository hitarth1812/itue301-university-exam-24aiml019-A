const express = require('express')
const Parcel = require('../models/Parcel')
const Hub = require('../models/Hub')
const authGuard = require('../middleware/authGuard')
const authorize = require('../middleware/authorize')
const validateParcel = require('../middleware/validateParcel')
const Customer = require('../models/Customer')
const parcelEvents = require('../events/parcelEvents')

const router = express.Router()

// the only allowed order of statuses
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered']

// charge = 50 + 20 x kg, x1.5 for express, rounded to the nearest rupee
function calculateCharge(weightKg, serviceType) {
  let charge = 50 + 20 * weightKg
  if (serviceType === 'express') {
    charge = charge * 1.5
  }
  return Math.round(charge)
}

// 'SP' + time in ms + 3 random digits
function makeTrackingId() {
  const randomDigits = String(Math.floor(Math.random() * 1000)).padStart(3, '0')
  return 'SP' + Date.now() + randomDigits
}

// POST /api/v1/parcels  (customer) - book a parcel
router.post('/', authGuard, authorize('customer'), validateParcel, async (req, res) => {
  const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body

  if (!originHubId) {
    return res.status(400).json({ success: false, message: 'originHubId is required.' })
  }

  // a badly formed id makes findById throw a CastError, which errorHandler turns into 400
  const hub = await Hub.findById(originHubId)
  if (!hub) {
    return res.status(400).json({ success: false, message: 'Origin hub does not exist.' })
  }
  if (!hub.isOperational) {
    return res.status(400).json({ success: false, message: 'Origin hub is not operational right now.' })
  }

  // charge is worked out here on the server. A charge sent by the client is never read.
  const parcel = await Parcel.create({
    trackingId: makeTrackingId(),
    customerId: req.user.id,
    originHubId: hub._id,
    destinationCity: destinationCity.trim(),
    weightKg,
    serviceType,
    charge: calculateCharge(weightKg, serviceType),
  })

  // The email comes from the database (the logged-in customer), never from the request body
  const customer = await Customer.findById(req.user.id).select('email')

  res.status(201).json({ success: true, parcel })

  // Announce the booking AFTER the response has been sent (setImmediate runs on the next turn of
  // Node's loop). emit() does not wait for the listener, so the 2-second notification runs in the
  // background and the customer never waits for it.
  setImmediate(() => {
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      email: customer ? customer.email : '',
    })
  })
})

// GET /api/v1/parcels/my  (customer) - my parcels, newest first
// (this must be written before any '/:id' route, or "my" would be read as an id)
router.get('/my', authGuard, authorize('customer'), async (req, res) => {
  const parcels = await Parcel.find({ customerId: req.user.id })
    .sort({ createdAt: -1 })
    .populate('originHubId', 'name city')

  res.json({ success: true, parcels })
})

// PATCH /api/v1/parcels/:id/cancel  (owner only)
router.patch('/:id/cancel', authGuard, async (req, res) => {
  const parcel = await Parcel.findById(req.params.id)

  if (!parcel) {
    return res.status(404).json({ success: false, message: 'Parcel not found.' })
  }

  // parcel.customerId is an ObjectId, so turn it into a string before comparing
  if (String(parcel.customerId) !== req.user.id) {
    return res.status(403).json({ success: false, message: 'This is not your parcel.' })
  }

  if (parcel.status !== 'booked') {
    return res.status(400).json({ success: false, message: 'Only a booked parcel can be cancelled.' })
  }

  parcel.status = 'cancelled'
  await parcel.save()
  await parcel.populate('originHubId', 'name city')

  res.json({ success: true, parcel })
})

// PATCH /api/v1/parcels/:id/status  (agent) - move forward exactly one step
router.patch('/:id/status', authGuard, authorize('agent'), async (req, res) => {
  const newStatus = req.body && req.body.status
  const parcel = await Parcel.findById(req.params.id)

  if (!parcel) {
    return res.status(404).json({ success: false, message: 'Parcel not found.' })
  }

  const currentIndex = FLOW.indexOf(parcel.status)

  // cancelled parcels are not in FLOW, so indexOf gives -1
  if (currentIndex === -1) {
    return res.status(400).json({ success: false, message: `A ${parcel.status} parcel cannot be updated.` })
  }

  if (currentIndex === FLOW.length - 1) {
    return res.status(400).json({ success: false, message: 'Parcel is already delivered.' })
  }

  const nextStatus = FLOW[currentIndex + 1]
  if (newStatus !== nextStatus) {
    return res.status(400).json({
      success: false,
      message: `Invalid change. Status is "${parcel.status}" and can only move to "${nextStatus}".`,
    })
  }

  parcel.status = nextStatus
  await parcel.save()
  await parcel.populate('originHubId', 'name city')

  res.json({ success: true, parcel })
})

module.exports = router
