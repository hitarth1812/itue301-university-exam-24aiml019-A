// Use after authGuard. Example: authorize('agent') lets only agents through.
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'You are not allowed to do this.' })
    }
    next()
  }
}

module.exports = authorize
