const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { getDailyRewards } = require('../rewards');

const session = (user) => ({
  token: jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, { expiresIn: '7d' }),
  user: { id: user.id, username: user.username, email: user.email },
});

// Force inputs to strings so objects like { "$ne": null } can't reach a query
const str = (v) => (typeof v === 'string' ? v.trim() : '');

router.post('/signup', async (req, res) => {
  const username = str(req.body.username).toLowerCase();
  const email = str(req.body.email).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  if (!/^[a-z0-9_]{3,20}$/.test(username))
    return res.status(400).json({ message: 'Username: 3-20 letters, numbers or _' });
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: 'Enter a valid email' });
  if (password.length < 6) return res.status(400).json({ message: 'Password needs at least 6 characters' });

  try {
    const user = await User.create({ username, email, password: await bcrypt.hash(password, 10) });
    res.status(201).json(session(user));
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'Email or username already taken' });
    throw err;
  }
});

router.post('/login', async (req, res) => {
  const email = str(req.body.email).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password)))
    return res.status(401).json({ message: 'Wrong email or password' });
  res.json(session(user));
});

router.get('/rewards', auth, async (req, res) => {
  const rewards = await getDailyRewards(req.user.id);
  if (!rewards) return res.status(404).json({ message: 'Account not found' });
  res.json(rewards);
});

module.exports = router;
