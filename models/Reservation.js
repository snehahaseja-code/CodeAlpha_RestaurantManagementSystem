const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema(
  {
    customerName: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      match: [/^[0-9+\-\s()]{7,20}$/, 'Please provide a valid phone number'],
    },
    tableId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Table',
      required: [true, 'Table reference is required'],
    },
    reservationDate: {
      type: Date,
      required: [true, 'Reservation date is required'],
    },
    reservationTime: {
      type: String, // stored as "HH:MM" (24h) for simple equality checks
      required: [true, 'Reservation time is required'],
      match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'Time must be in HH:MM 24-hour format'],
    },
    guests: {
      type: Number,
      required: [true, 'Number of guests is required'],
      min: [1, 'At least 1 guest is required'],
    },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled', 'completed'],
      default: 'confirmed',
    },
  },
  { timestamps: true, versionKey: false }
);

// Speeds up the "is this table already booked at this date/time?" check
reservationSchema.index({ tableId: 1, reservationDate: 1, reservationTime: 1 });

module.exports = mongoose.model('Reservation', reservationSchema);
