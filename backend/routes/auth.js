import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = Router();
const makeToken = id => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const publicUser = user => ({ id: user._id, fullName: user.fullName, email: user.email, role: user.role });

router.post('/register', async (req, res, next) => {
  try {
    const { fullName, email, password, role = 'donor' } = req.body;
    const allowedRoles = ['donor', 'receiver', 'volunteer', 'ngo'];
    if (!fullName?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ message: 'Full name, email and password are required' });
    }
    if (password.length < 6) return res.status(400).json({ message: 'Password must contain at least 6 characters' });
    if (!allowedRoles.includes(role)) return res.status(400).json({ message: 'Please select a valid account type' });

    const normalizedEmail = email.toLowerCase().trim();
    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) return res.status(409).json({ message: 'An account with this email already exists' });

    const hashed = await bcrypt.hash(password, 12);
    const user = await User.create({ fullName: fullName.trim(), email: normalizedEmail, password: hashed, role });
    res.status(201).json({ message: 'Account created', token: makeToken(user._id), user: publicUser(user) });
  } catch (error) { next(error); }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase().trim() }).select('+password');
    if (!user || !(await bcrypt.compare(password || '', user.password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    res.json({ message: 'Login successful', token: makeToken(user._id), user: publicUser(user) });
  } catch (error) { next(error); }
});

router.get('/me', protect, (req, res) => res.json({ user: publicUser(req.user) }));
export default router;
