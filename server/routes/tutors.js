import express from 'express';
import { Tutor } from '../models/Tutor.js';
import { authenticate } from '../middleware/auth.js';
import { getUpcomingSlots } from '../utils.js';

const router = express.Router();

const PROFILE_FIELDS = ['subjects','expertise','experience','hourlyRate','bio','phone','meetingLink'];

const withSlots = (tutor) => ({ ...tutor.toObject(), slots: getUpcomingSlots(tutor) });

router.get('/', async (req, res) => {
  try {
    const tutors = await Tutor.find();
    res.json(tutors.map(withSlots));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/profile', authenticate, async (req, res) => {
  try {
    const update = {};
    PROFILE_FIELDS.forEach(f => {
      if (req.body[f] !== undefined) update[f] = req.body[f];
    });

    if (!Object.keys(update).length) {
      return res.status(400).json({ error: 'No valid fields provided' });
    }

    const tutor = await Tutor.findByIdAndUpdate(
      req.user.id,
      { $set: update },
      { new: true, runValidators: true }
    ).select('-password');

    if (!tutor) return res.status(404).json({ error: 'Tutor not found' });

    res.json(withSlots(tutor));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const tutor = await Tutor.findById(req.params.id);
    if (!tutor) return res.status(404).json({ error: 'Tutor not found' });
    res.json(withSlots(tutor));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id/slots', authenticate, async (req, res) => {
  try {
    const { slotId } = req.body;
    const tutor = await Tutor.findById(req.params.id);
    if (!tutor) return res.status(404).json({ error: 'Tutor not found' });

    const [, dateStr, timeStr] = slotId.split('|');
    const slotDate = new Date(dateStr + 'T' + timeStr);
    const existing = tutor.bookings.find(b =>
      b.date.toDateString() === slotDate.toDateString() &&
      b.time === timeStr &&
      b.status === 'confirmed'
    );
    if (existing) existing.status = 'cancelled';

    await tutor.save();
    res.json(withSlots(tutor));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id/availability', authenticate, async (req, res) => {
  try {
    const { availability } = req.body;
    const tutor = await Tutor.findById(req.params.id);
    if (!tutor) return res.status(404).json({ error: 'Tutor not found' });

    // Accept either a patterns array or a { day: [hours] } map (defensive fallback).
    let normalized = availability;
    if (normalized && !Array.isArray(normalized) && typeof normalized === 'object') {
      normalized = Object.entries(normalized).flatMap(([dayOfWeek, hours]) => {
        if (!Array.isArray(hours)) return [];
        const sorted = [...new Set(hours)].sort((a, b) => a - b);
        const patterns = [];
        let start = null, prev = null;
        sorted.forEach(h => {
          if (start === null) { start = h; prev = h; return; }
          if (h === prev + 1) { prev = h; return; }
          patterns.push({ dayOfWeek, startTime: `${String(start).padStart(2,'0')}:00`, endTime: `${String(prev+1).padStart(2,'0')}:00`, duration: 60 });
          start = h; prev = h;
        });
        if (start !== null)
          patterns.push({ dayOfWeek, startTime: `${String(start).padStart(2,'0')}:00`, endTime: `${String(prev+1).padStart(2,'0')}:00`, duration: 60 });
        return patterns;
      });
    }

    tutor.availability = Array.isArray(normalized) ? normalized : [];
    await tutor.save();
    res.json(withSlots(tutor));
  } catch (err) {
    console.error('[availability PATCH]', err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
