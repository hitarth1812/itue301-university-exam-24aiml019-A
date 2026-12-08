require('dotenv').config()

const express = require('express')
const cors = require('cors')
const connectDB = require('./config/db')
const Customer = require('./models/Customer')
const Parcel = require('./models/Parcel')

const requestLogger = require('./middleware/requestLogger')
const notFound = require('./middleware/notFound')
const errorHandler = require('./middleware/errorHandler')

const authRoutes = require('./routes/auth')
const hubRoutes = require('./routes/hubs')
const parcelRoutes = require('./routes/parcels')

// Loading this file registers the 'parcel-booked' listener. It is done ONCE, here.
require('./listeners/notificationListener')

const app = express()

// Order matters: logger -> cors -> json body -> routes -> 404 -> error handler
app.use(requestLogger)
// exposedHeaders lets the browser's JavaScript read the X-Cache header (browsers hide it otherwise)
app.use(cors({ origin: 'http://localhost:5173', exposedHeaders: ['X-Cache'] }))
app.use(express.json())

app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/hubs', hubRoutes)
app.use('/api/v1/parcels', parcelRoutes)

app.use(notFound)
app.use(errorHandler)

async function startServer() {
  if (!process.env.JWT_SECRET || !process.env.MONGO_URI) {
    console.error('Missing JWT_SECRET or MONGO_URI. Copy .env.example to .env first.')
    process.exit(1)
  }

  await connectDB()

  // make sure the unique indexes exist before the first request arrives
  await Customer.init()
  await Parcel.init()

  const port = process.env.PORT || 5000
  app.listen(port, () => console.log(`SwiftParcel API running on http://localhost:${port}/api/v1`))
}

startServer().catch((error) => {
  console.error('Could not start server:', error.message)
  process.exit(1)
})
