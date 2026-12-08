const EventEmitter = require('events')

// Our own emitter type. Routes call parcelEvents.emit(...) and listeners react with parcelEvents.on(...).
class ParcelEvents extends EventEmitter {}

// Export ONE shared instance, so the route and the listener talk through the same object.
module.exports = new ParcelEvents()
