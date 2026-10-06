import express from 'express';
import { Booking } from '../models/Booking.js';
import { Tutor } from '../models/Tutor.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authenticate, async (req, res) => {
  try {
    const { tutorId, studentId, studentName, date, time, duration } = req.body;
    const tutor = await Tutor.findById(tutorId);
    if (!tutor) return res.status(404).json({ error: 'Tutor not found' });

    // Check if the slot is available (not already booked)
    const existingBooking = tutor.bookings.find(b =>
      b.date.toDateString() === new Date(date).toDateString() &&
      b.time === time &&
      b.status === 'confirmed'
    );

    if (existingBooking) {
      return res.status(400).json({ error: 'Slot already booked' });
    }

    // Create the booking
    const booking = new Booking({
      tutorId,
      studentId,
      studentName,
      date: new Date(date),
      time,
      duration,
      hourlyRate: tutor.hourlyRate || 0,
      status: 'confirmed'
    });

    await booking.save();

    // Add booking to tutor's bookings array
    tutor.bookings.push({
      date: new Date(date),
      time,
      duration,
      studentId,
      studentName,
      status: 'confirmed'
    });

    await tutor.save();

    res.json(booking);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/student/:studentId', async (req, res) => {
  try {
    const bookings = await Booking.find({ studentId: req.params.studentId });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/tutor/:tutorId', async (req, res) => {
  try {
    const bookings = await Booking.find({ tutorId: req.params.tutorId });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
