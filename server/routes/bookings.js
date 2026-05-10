import express from 'express';
import { Booking } from '../models/Booking.js';
import { Tutor } from '../models/Tutor.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authenticate, async (req, res) => {
  try {
    const { tutorId, slotId } = req.body;
    const tutor = await Tutor.findById(tutorId);
    if (!tutor) return res.status(404).json({ error: 'Tutor not found' });

    const slot = tutor.slots.find(s => s.id === slotId);
    if (!slot || !slot.available) return res.status(400).json({ error: 'Slot not available' });

    slot.bookedBy = req.user.id;
    slot.available = false;
    await tutor.save();

    const booking = new Booking({
      tutorId,
      studentId: req.user.id,
      tutorName: tutor.name,
      studentName: req.body.studentName,
      slot: { id: slot.id, day: slot.day, time: slot.time },
      date: new Date().toISOString().split('T')[0]
    });

    await booking.save();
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
