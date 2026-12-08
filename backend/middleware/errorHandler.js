// Must be registered LAST. It has 4 parameters, which is how Express knows it is an error handler.
function errorHandler(error, req, res, next) {
  // Mongoose validation failed (required, min, max, enum, match ...). Send every message as a list.
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((item) => item.message)
    return res.status(400).json({ success: false, message: 'Validation failed', errors: messages })
  }

  // 11000 = duplicate value in a unique field (e.g. same email twice)
  if (error.code === 11000) {
    const field = Object.keys(error.keyValue || {})[0] || 'value'
    const value = error.keyValue ? error.keyValue[field] : ''
    return res.status(409).json({ success: false, message: `The ${field} "${value}" is already in use.` })
  }

  // Bad ObjectId such as /parcels/abc/cancel
  if (error.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid id' })
  }

  // Broken JSON sent by the client
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Request body is not valid JSON.' })
  }

  // Anything else is our fault. Log it on the server, but do not send the stack trace.
  console.error(error)
  res.status(500).json({ success: false, message: 'Something went wrong on the server.' })
}

module.exports = errorHandler
