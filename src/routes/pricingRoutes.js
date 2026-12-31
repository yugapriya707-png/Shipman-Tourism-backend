const express = require('express');
const router = express.Router();
const pricingController = require('../controllers/pricingController');

router.get('/:vehicleId', pricingController.getVehiclePricing);
router.post('/calculate', pricingController.calculateVehicleQuote);

module.exports = router;
