// Run with: node seed.js   (safe to run many times - it never creates duplicates)
require('dotenv').config()

const mongoose = require('mongoose')
const bcrypt = require('bcrypt')
const connectDB = require('./config/db')
const Hub = require('./models/Hub')
const Customer = require('./models/Customer')

const hubs = [
  { name: 'Surat Central Hub', city: 'Surat', pincode: '395003', isOperational: true },
  { name: 'Ahmedabad Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { name: 'Mumbai Hub', city: 'Mumbai', pincode: '400001', isOperational: false },
]

// DEMO accounts only - not real passwords
const demoUsers = [
  { name: 'Demo Agent', email: 'agent@swiftparcel.com', password: 'Agent@123', phone: '9000000001', role: 'agent' },
  { name: 'Demo Customer', email: 'customer@swiftparcel.com', password: 'Customer@123', phone: '9000000002', role: 'customer' },
]

async function seed() {
  await connectDB()

  for (const hub of hubs) {
    // upsert = insert if the hub name is not there yet, otherwise leave it alone
    // runValidators makes the pincode / required rules apply to this insert too
    await Hub.updateOne({ name: hub.name }, { $setOnInsert: hub }, { upsert: true, runValidators: true })
  }

  for (const user of demoUsers) {
    const exists = await Customer.findOne({ email: user.email })
    if (!exists) {
      const hashedPassword = await bcrypt.hash(user.password, 10)
      await Customer.create({ ...user, password: hashedPassword })
    }
  }

  console.log('Seed finished. Hubs in database:', await Hub.countDocuments())
  console.log('--- DEMO credentials (for testing only) ---')
  for (const user of demoUsers) {
    console.log(`${user.role}: ${user.email} / ${user.password}`)
  }

  await mongoose.disconnect()
}

seed().catch((error) => {
  console.error('Seed failed:', error.message)
  process.exit(1)
})
