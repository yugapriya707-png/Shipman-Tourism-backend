const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const env = require('./config/env');
const routes = require('./routes');
const { apiLimiter } = require('./middleware/rateLimiter');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

// Security headers (allow cross-origin images for bus photos)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

const extraOrigins = (env.clientUrl || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const allowedOrigins = [
  ...extraOrigins,
  'https://shipman-tourism-frontend.vercel.app',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
];

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
        return cb(null, true);
      }
      if (!env.isProd) return cb(null, true);
      return cb(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

if (!env.isProd) {
  app.use(morgan('dev'));
}

// Serve ONLY public vehicle images and admin-configured UPI QR code statically.
// Identity documents and payment proof screenshots are NEVER exposed publicly!
app.use('/uploads/vehicles', express.static(path.resolve(__dirname, 'uploads/vehicles')));
app.use('/uploads/qr', express.static(path.resolve(__dirname, 'uploads/qr')));

// Rate limiting on API routes
app.use('/api', apiLimiter, routes);

app.get('/', (_req, res) => {
  res.json({
    name: 'SHIPMAN TOURISM - Bus Rental Booking API',
    location: 'Sempatti Bus Stand, Dindigul, Tamil Nadu',
    health: '/api/health',
    docs: '/api',
  });
});

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
