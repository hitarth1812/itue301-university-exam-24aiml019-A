// Logs every request as: [METHOD] [PATH] [STATUS] [TIME ms]
function requestLogger(req, res, next) {
  const startTime = Date.now()

  // 'finish' fires after the response has been sent, so the status code is known
  res.on('finish', () => {
    const timeTaken = Date.now() - startTime
    console.log(`[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${timeTaken}ms]`)
  })

  next()
}

module.exports = requestLogger
