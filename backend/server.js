require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const { MONGO_URI, JWT_SECRET, CLIENT_URL, PORT = 5000 } = process.env;
if (!MONGO_URI || !JWT_SECRET) {
  console.error('Set MONGO_URI and JWT_SECRET (see .env.example)');
  process.exit(1);
}

const app = express();
// CLIENT_URL may hold several comma-separated origins; unset allows all (local dev)
app.use(cors({ origin: CLIENT_URL ? CLIENT_URL.split(',').map((u) => u.trim().replace(/\/$/, '')) : '*' }));
app.use(express.json({ limit: '3mb' }));

app.get('/', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/posts', require('./routes/posts'));

app.use((req, res) => res.status(404).json({ message: 'Not found' }));
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status === 500) console.error(err);
  const message = status === 413 ? 'Image is too large' : status === 500 ? 'Something went wrong' : 'Bad request';
  res.status(status).json({ message });
});

mongoose
  .connect(MONGO_URI)
  .then(() => app.listen(PORT, () => console.log(`API running on port ${PORT}`)))
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
