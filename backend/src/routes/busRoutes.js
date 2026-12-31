const express = require('express');
const router = express.Router();
const busController = require('../controllers/busController');
const { optionalAuth } = require('../middleware/auth');

router.get('/categories', busController.getCategories);
router.get('/', optionalAuth, busController.listBuses);
router.get('/:id', optionalAuth, busController.getBusById);

module.exports = router;
