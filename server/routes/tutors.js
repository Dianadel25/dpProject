import express from 'express';
import { Tutor } from '../models/Tutor.js';
import { Review } from '../models/Review.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const tutors = await Tutor.find();
    res.json(tutors);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const tutor = await Tutor.findById(req.params.id);
    if (!tutor) return res.status(404).json({ error: 'Tutor not found' });
    res.json(tutor);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id/slots', authenticate, async (req, res) => {
  try {
    const { slotId } = req.body;
    const tutor = await Tutor.findById(req.params.id);
    if (!tutor) return res.status(404).json({ error: 'Tutor not found' });

    const slot = tutor.slots.find(s => s.id === slotId);
    if (slot) {
      slot.available = !slot.available;
      await tutor.save();
    }
    res.json(tutor);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
