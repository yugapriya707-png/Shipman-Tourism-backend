const express = require('express');
const router = express.Router();
const cmsController = require('../controllers/cmsController');
const { optionalAuth } = require('../middleware/auth');

router.get('/rules', optionalAuth, cmsController.getRentalRules);
router.get('/business', cmsController.getBusinessSettings);
router.get('/videos', optionalAuth, cmsController.getYoutubeVideos);

module.exports = router;
