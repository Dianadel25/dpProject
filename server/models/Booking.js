import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  tutorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tutor', required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  studentName: String,
  date: { type: Date, required: true },
  time: { type: String, required: true },
  duration: { type: Number, required: true },
  hourlyRate: { type: Number, default: 0 },
  status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
  reviewed: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

export const Booking = mongoose.model('Booking', bookingSchema);
