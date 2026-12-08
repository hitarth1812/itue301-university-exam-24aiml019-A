const express = require('express')
const Hub = require('../models/Hub')
const authGuard = require('../middleware/authGuard')
const authorize = require('../middleware/authorize')

const router = express.Router()

// GET /api/v1/hubs  (public)
router.get('/', async (req, res) => {
  const hubs = await Hub.find().sort({ city: 1 })
  res.json({ success: true, hubs })
})

// PATCH /api/v1/hubs/:id  (agent only) - switch isOperational on/off
router.patch('/:id', authGuard, authorize('agent'), async (req, res) => {
  const hub = await Hub.findById(req.params.id)

  if (!hub) {
    return res.status(404).json({ success: false, message: 'Hub not found.' })
  }

  hub.isOperational = !hub.isOperational
  await hub.save()

  res.json({ success: true, hub })
})

module.exports = router
