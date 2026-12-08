const mongoose = require('mongoose')

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    // select: false means the password is NOT returned unless we ask for it with .select('+password')
    password: { type: String, required: true, select: false },
    phone: { type: String },
    role: { type: String, enum: ['customer', 'agent', 'admin'], default: 'customer' },
  },
  { timestamps: true }
)

module.exports = mongoose.model('Customer', customerSchema)
