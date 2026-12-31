const express = require('express');
const router = express.Router();
const offerController = require('../controllers/offerController');
const { optionalAuth } = require('../middleware/auth');

router.get('/', optionalAuth, offerController.listOffers);

module.exports = router;
