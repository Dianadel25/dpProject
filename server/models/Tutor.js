import mongoose from 'mongoose';

const tutorSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true, required: true },
  password: String,
  role: { type: String, default: 'tutor' },
  avatarColor: String,
  subjects: [String],
  experience: Number,
  expertise: String,
  hourlyRate: Number,
  phone: String,
  bio: String,
  slots: [{
    id: String,
    day: String,
    time: String,
    available: Boolean,
    bookedBy: String
  }],
  createdAt: { type: Date, default: Date.now }
});

export const Tutor = mongoose.model('Tutor', tutorSchema);
