const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const cmsController = require('../controllers/cmsController');
const { authenticate, optionalAuth } = require('../middleware/auth');
const { uploadPaymentProof } = require('../middleware/upload');

router.get('/qr-code', paymentController.getQrCode);
router.post('/submit-proof', optionalAuth, uploadPaymentProof.single('screenshot'), paymentController.submitPaymentProof);

router.use(authenticate);

router.get('/my-payments', paymentController.getMyPayments);
router.get('/my-receipts', cmsController.listMyReceipts);
router.get('/:paymentId/screenshot', paymentController.streamPaymentScreenshot);

module.exports = router;
