const NodeCache = require('node-cache')

// One shared cache for the whole server. Every saved item is deleted by itself after 60 seconds (stdTTL).
// Every file that requires this gets the SAME object, because Node loads a module only once.
const cache = new NodeCache({ stdTTL: 60 })

module.exports = cache
