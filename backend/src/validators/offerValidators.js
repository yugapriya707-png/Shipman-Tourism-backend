const { body } = require('express-validator');

const offerValidator = [
  body('title').trim().isLength({ min: 3, max: 160 }).withMessage('Offer title is required.'),
  body('code').trim().isLength({ min: 3, max: 40 }).withMessage('Offer code is required.'),
  body('offerType').trim().notEmpty().withMessage('Offer type is required.'),
  body('discountType').isIn(['percentage', 'fixed']).withMessage('Discount type must be percentage or fixed.'),
  body('discountValue').isFloat({ gt: 0 }).withMessage('Discount value must be greater than 0.'),
  body('startDate').isISO8601().withMessage('Valid start date is required.'),
  body('endDate').isISO8601().withMessage('Valid end date is required.'),
];

module.exports = { offerValidator };
