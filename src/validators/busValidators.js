const { body } = require('express-validator');

const createBusValidator = [
  body('name').trim().isLength({ min: 2, max: 150 }).withMessage('Bus name is required.'),
  body('registrationNumber')
    .trim()
    .isLength({ min: 4, max: 40 })
    .withMessage('Bus registration number is required.'),
  body('category').trim().notEmpty().withMessage('Bus category is required.'),
  body('seatingCapacity')
    .isInt({ min: 8, max: 80 })
    .withMessage('Seating capacity must be between 8 and 80.'),
  body('acType').isIn(['AC', 'Non-AC']).withMessage('AC type must be AC or Non-AC.'),
  body('seatType')
    .isIn(['Seater', 'Sleeper', 'Seater & Sleeper'])
    .withMessage('Seat type must be Seater, Sleeper, or Seater & Sleeper.'),
  body('availabilityStatus')
    .optional()
    .isIn(['Available', 'Booked', 'Maintenance', 'Inactive'])
    .withMessage('Invalid availability status.'),
];

const createPricingValidator = [
  body('busId').isInt({ min: 1 }).withMessage('Valid busId is required.'),
  body('pricingType')
    .isIn(['one_day', 'two_day', 'three_day', 'weekly', 'custom'])
    .withMessage('Invalid pricing type.'),
  body('label').trim().notEmpty().withMessage('Pricing label is required.'),
  body('minDays').isInt({ min: 1 }).withMessage('minDays must be at least 1.'),
  body('originalPrice').isFloat({ min: 1 }).withMessage('Original price must be greater than 0.'),
  body('offerPrice').isFloat({ min: 1 }).withMessage('Offer price must be greater than 0.'),
  body('advanceAmount').optional().isFloat({ min: 0 }),
  body('securityDeposit').optional().isFloat({ min: 0 }),
];

module.exports = { createBusValidator, createPricingValidator };
