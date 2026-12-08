// Must be registered LAST. It has 4 parameters, which is how Express knows it is an error handler.
function errorHandler(error, req, res, next) {
  // Mongoose validation failed (e.g. a required field is missing)
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((item) => item.message)
    return res.status(400).json({ success: false, message: messages.join(', '), errors: messages })
  }

  // 11000 = duplicate value in a unique field (e.g. same email twice)
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0] || 'value'
    return res.status(409).json({ success: false, message: `Duplicate ${field}. It already exists.` })
  }

  // Bad ObjectId such as /parcels/abc/cancel
  if (error.name === 'CastError') {
    return res.status(400).json({ success: false, message: `Invalid ${error.path}: ${error.value}` })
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
