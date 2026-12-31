const express = require('express');
const router = express.Router();
const vehicleController = require('../controllers/vehicleController');
const { optionalAuth } = require('../middleware/auth');

router.get('/categories', vehicleController.listCategories);
router.get('/', optionalAuth, vehicleController.listVehicles);
router.get('/:id', optionalAuth, vehicleController.getVehicleById);

module.exports = router;
