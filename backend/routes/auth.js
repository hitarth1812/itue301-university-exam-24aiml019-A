const express = require('express')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const Customer = require('../models/Customer')

const router = express.Router()

// Build the safe version of a customer (never includes the password hash)
function safeCustomer(customer) {
  return {
    id: customer._id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    role: customer.role,
  }
}

// POST /api/v1/auth/register
router.post('/register', async (req, res) => {
  const { name, email, password, phone } = req.body || {}

  // Only hash a real, non-empty text password. Otherwise leave it undefined so the schema
  // says "Password is required" (bcrypt would crash on undefined).
  const hashedPassword = password && typeof password === 'string' ? await bcrypt.hash(password, 10) : undefined

  // role is ALWAYS customer. Any role sent by the client is ignored.
  // Missing or bad fields throw a ValidationError (400 with a list of messages).
  // A duplicate email throws error code 11000, which errorHandler turns into 409.
  const customer = await Customer.create({ name, email, password: hashedPassword, phone, role: 'customer' })

  res.status(201).json({ success: true, customer: safeCustomer(customer) })
})

// POST /api/v1/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body || {}

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'email and password are required.' })
  }

  // password is select:false in the model, so we must ask for it here
  const customer = await Customer.findOne({ email: String(email).toLowerCase().trim() }).select('+password')

  // same message for "no such user" and "wrong password" so attackers learn nothing
  const passwordMatches = customer && (await bcrypt.compare(password, customer.password))
  if (!passwordMatches) {
    return res.status(401).json({ success: false, message: 'Invalid email or password.' })
  }

  const token = jwt.sign({ id: customer._id, role: customer.role }, process.env.JWT_SECRET, { expiresIn: '1h' })

  res.json({ success: true, token, customer: safeCustomer(customer), role: customer.role })
})

module.exports = router
