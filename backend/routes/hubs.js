const express = require('express')
const Hub = require('../models/Hub')
const cache = require('../cache/cache')
const authGuard = require('../middleware/authGuard')
const authorize = require('../middleware/authorize')

const router = express.Router()

const HUBS_KEY = 'hubs:all' // the one cache key for the hub list

// GET /api/v1/hubs  (public) - served from the cache when possible
router.get('/', async (req, res) => {
  const cachedHubs = cache.get(HUBS_KEY)

  // HIT: we already have the list in memory, so MongoDB is not asked at all
  if (cachedHubs) {
    res.set('X-Cache', 'HIT')
    return res.json({ success: true, hubs: cachedHubs })
  }

  // MISS: read from MongoDB (.lean() gives plain objects, which are safe to store) and remember it for 60 s
  const hubs = await Hub.find().sort({ city: 1 }).lean()
  cache.set(HUBS_KEY, hubs)

  res.set('X-Cache', 'MISS')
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

  // Only reached when the save worked. Throw away the old list so the next GET reads fresh data.
  cache.del(HUBS_KEY)

  res.json({ success: true, hub })
})

module.exports = router
