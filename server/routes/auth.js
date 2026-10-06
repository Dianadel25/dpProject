import express from 'express';
import bcryptjs from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { Tutor } from '../models/Tutor.js';

const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    let user = await User.findOne({ email });
    
    if (!user) {
      user = await Tutor.findOne({ email });
    }

    if (!user || !await bcryptjs.compare(password, user.password)) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET);
    res.json({ user: { ...user.toObject(), id: user._id }, token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/register', async (req, res) => {
  try {
    const { email, password, name, phone, role, subjects, experience, expertise, hourlyRate, bio, meetingLink } = req.body;

    const existingUser = await User.findOne({ email }) || await Tutor.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already in use' });
    }

    const hashedPassword = await bcryptjs.hash(password, 10);
    const colors = ['#3D5A94','#6B4F8A','#3A7A5C','#8A4F4F','#7A6B3A','#4F7A8A'];
    const avatarColor = colors[Math.floor(Math.random() * colors.length)];

    let newUser;
    if (role === 'tutor') {
      newUser = new Tutor({
        name,
        email,
        password: hashedPassword,
        role: 'tutor',
        avatarColor,
        subjects:    subjects    || [],
        experience:  experience  || 0,
        expertise:   expertise   || 'Beginner',
        hourlyRate:  hourlyRate  || 0,
        phone:       phone       || '',
        bio:         bio         || '',
        meetingLink: meetingLink || '',  
        availability: [],
        bookings: [],
      });
    } else {
      newUser = new User({
        name,
        email,
        password: hashedPassword,
        role: 'student',
        avatarColor,
        phone: phone || ''
      });
    }

    await newUser.save();
    const token = jwt.sign({ id: newUser._id, role: newUser.role }, process.env.JWT_SECRET);
    res.json({ user: { ...newUser.toObject(), id: newUser._id }, token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
