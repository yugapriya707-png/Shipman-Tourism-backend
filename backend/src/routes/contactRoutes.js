const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');
const { contactLimiter } = require('../middleware/rateLimiter');

router.get('/company', contactController.getCompanyInfo);
router.post('/contact', contactLimiter, contactController.submitContactMessage);

module.exports = router;
