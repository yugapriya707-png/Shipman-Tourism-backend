const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const documentController = require('../controllers/documentController');
const { authenticate, optionalAuth } = require('../middleware/auth');
const { uploadBookingDocuments } = require('../middleware/upload');
const validate = require('../middleware/validate');
const { createBookingValidator } = require('../validators/bookingValidators');

// Public or authenticated customer can submit a booking (supports optional identityDocument file)
router.post(
  '/',
  optionalAuth,
  uploadBookingDocuments.fields([{ name: 'identityDocument', maxCount: 1 }]),
  createBookingValidator,
  validate,
  bookingController.createBooking
);

// Authenticated customer routes
router.use(authenticate);

router.get('/my-bookings', bookingController.getMyBookings);
router.get('/my-documents', documentController.getMyDocuments);
router.get('/:id', bookingController.getBookingById);
router.post('/:id/request-cancellation', bookingController.requestCancellation);
router.post(
  '/:id/documents',
  uploadBookingDocuments.fields([
    { name: 'drivingLicenceFront', maxCount: 1 },
    { name: 'drivingLicenceBack', maxCount: 1 },
    { name: 'aadhaarCard', maxCount: 1 },
  ]),
  documentController.uploadDocuments
);

module.exports = router;
