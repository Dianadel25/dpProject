import express from 'express';
import { Review } from '../models/Review.js';
import { Booking } from '../models/Booking.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authenticate, async (req, res) => {
  try {
    const { tutorId, bookingId, rating, comment } = req.body;
    const review = new Review({
      tutorId,
      studentId: req.user.id,
      studentName: req.body.studentName,
      rating,
      comment,
      date: new Date().toISOString().split('T')[0]
    });

    await review.save();

    if (bookingId) {
      await Booking.findByIdAndUpdate(bookingId, { reviewed: true });
    }

    res.json(review);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/tutor/:tutorId', async (req, res) => {
  try {
    const reviews = await Review.find({ tutorId: req.params.tutorId });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
