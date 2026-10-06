import mongoose from 'mongoose';
 
const tutorSchema = new mongoose.Schema({
  name:        String,
  email:       { type: String, unique: true, required: true },
  password:    String,
  role:        { type: String, default: 'tutor' },
  avatarColor: String,
 
  // ── Teaching profile ──────────────────────────────────────────────────────
  subjects:    [String],
  experience:  Number,
  expertise:   {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
  },
  hourlyRate:  Number,
  phone:       String,
  bio:         String,
 
  /**
   * meetingLink — the tutor's permanent Zoom / Google Meet / Teams URL.
   * Required for the account to appear as "fully set up".
   * Delivered to students automatically in the booking confirmation.
   */
  meetingLink: {
    type:    String,
    default: '',
    trim:    true,
  },
 
  // ── Weekly availability template ─────────────────────────────────────────
  // NOT set during registration — configured in the dashboard after sign-up.
  availability: [{
    dayOfWeek: {
      type: String,
      enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    },
    startTime: String,  // "HH:MM"
    endTime:   String,  // "HH:MM"
    duration:  { type: Number, default: 60 },
  }],
 
  // ── Embedded bookings ─────────────────────────────────────────────────────
  bookings: [{
    date:        Date,
    time:        String,   // "HH:MM"
    duration:    Number,   // minutes
    studentId:   String,
    studentName: String,
    status: {
      type:    String,
      enum:    ['confirmed', 'cancelled'],
      default: 'confirmed',
    },
  }],
 
  createdAt: { type: Date, default: Date.now },
});
 
export const Tutor = mongoose.model('Tutor', tutorSchema);
 