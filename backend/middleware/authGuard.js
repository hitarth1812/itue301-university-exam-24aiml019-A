const jwt = require('jsonwebtoken')

// Checks the "Authorization: Bearer <token>" header and sets req.user
function authGuard(req, res, next) {
  const header = req.headers.authorization

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Missing token. Please log in.' })
  }

  const token = header.split(' ')[1]

  try {
    // verify throws an error if the token is fake, changed or expired
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = { id: decoded.id, role: decoded.role }
    next()
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token.' })
  }
}

module.exports = authGuard
