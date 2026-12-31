const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const vehicleRoutes = require('./vehicleRoutes');
const pricingRoutes = require('./pricingRoutes');
const offerRoutes = require('./offerRoutes');
const bookingRoutes = require('./bookingRoutes');
const paymentRoutes = require('./paymentRoutes');
const contactRoutes = require('./contactRoutes');
const adminRoutes = require('./adminRoutes');
const cmsRoutes = require('./cmsRoutes');

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    service: 'SHIPMAN TOURISM Bike & Car Rental API',
    status: 'OK',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/vehicles', vehicleRoutes);
router.use('/pricing', pricingRoutes);
router.use('/offers', offerRoutes);
router.use('/bookings', bookingRoutes);
router.use('/payments', paymentRoutes);
router.use('/content', cmsRoutes);
router.use('/admin', adminRoutes);
router.use('/', contactRoutes);

module.exports = router;
