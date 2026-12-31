const { body } = require('express-validator');

const createBookingValidator = [
  body('vehicleId').isInt({ min: 1 }).withMessage('Please select a valid bike or car.'),
  body('customerName').trim().isLength({ min: 2, max: 120 }).withMessage('Customer name is required.'),
  body('mobileNumber').trim().matches(/^\d{6,15}$/).withMessage('Please enter a valid mobile number.'),
  body('journeyDate').optional({ checkFalsy: true }).isISO8601().withMessage('Valid pickup date is required (YYYY-MM-DD).'),
  body('rentalDays').optional({ checkFalsy: true }).isInt({ min: 1, max: 365 }),
];

const updateBookingStatusValidator = [
  body('bookingStatus')
    .isIn(['Pending', 'Confirmed', 'Payment Pending', 'Payment Submitted', 'Approved', 'Rejected', 'Cancelled', 'Completed'])
    .withMessage('Invalid booking status.'),
];

module.exports = { createBookingValidator, updateBookingStatusValidator };
