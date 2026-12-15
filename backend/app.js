const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
require('./cron/deleteExpiredImages');

connectDB();

const app = express();

const allowedOrigins = [
  'https://imd-task.vercel.app',
  'https://jaipur-imd.vercel.app',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

app.use(express.json());

const imageRoutes = require('./routes/imageRoutes');
const configRoutes = require('./routes/configRoutes');

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/images', imageRoutes);
app.use('/api/config', configRoutes);

app.get('/', (req, res) => {
  res.send('API running...');
});

// Global error handler (including Multer file upload errors)
app.use((err, req, res, next) => {
  console.error('❌ Unhandled Error:', err.message);
  if (err.name === 'MulterError') {
    const msg =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'File too large. Maximum allowed size is 5MB per image.'
        : err.message;
    return res.status(400).json({ msg });
  }
  const status = err.status || 500;
  return res.status(status).json({ msg: err.message || 'Internal Server Error' });
});

module.exports = app;
