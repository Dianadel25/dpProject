import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  tutorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tutor', required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tutorName: String,
  studentName: String,
  slot: {
    id: String,
    day: String,
    time: String
  },
  date: String,
  status: { type: String, default: 'confirmed' },
  reviewed: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

export const Booking = mongoose.model('Booking', bookingSchema);
