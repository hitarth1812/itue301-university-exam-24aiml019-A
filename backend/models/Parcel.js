const mongoose = require('mongoose')

const parcelSchema = new mongoose.Schema(
  {
    trackingId: { type: String, required: [true, 'Tracking id is required'], unique: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: [true, 'Customer is required'] },
    originHubId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hub', required: [true, 'Origin hub is required'] },
    destinationCity: { type: String, required: [true, 'Destination city is required'], trim: true },
    weightKg: {
      type: Number,
      required: [true, 'Weight is required'],
      min: [0.1, 'Weight must be at least 0.1 kg'],
      max: [30, 'Weight cannot be more than 30 kg'],
    },
    serviceType: {
      type: String,
      enum: { values: ['standard', 'express'], message: 'Service type must be standard or express' },
      default: 'standard',
    },
    charge: {
      type: Number,
      required: [true, 'Charge is required'],
      min: [0, 'Charge cannot be negative'],
    },
    status: {
      type: String,
      enum: {
        values: ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'],
        message: 'Status must be booked, in-transit, out-for-delivery, delivered or cancelled',
      },
      default: 'booked',
    },
  },
  { timestamps: true }
)

// Makes "my parcels, newest first" fast: find by customerId, already sorted by createdAt
parcelSchema.index({ customerId: 1, createdAt: -1 })

module.exports = mongoose.model('Parcel', parcelSchema)
