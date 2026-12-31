const { body } = require('express-validator');

const sendOtpValidator = [
  body('countryCode')
    .optional()
    .trim()
    .matches(/^\+\d{1,4}$/)
    .withMessage('Valid country code is required (e.g. +91).'),
  body('mobileNumber')
    .trim()
    .custom((val, { req }) => {
      const digits = String(val || '').replace(/\D/g, '');
      const cc = String(req.body.countryCode || '+91').trim();
      if (cc === '+91') {
        if (!/^[6-9]\d{9}$/.test(digits)) {
          throw new Error('Please enter a valid 10-digit Indian mobile number.');
        }
      } else if (!/^\d{6,15}$/.test(digits)) {
        throw new Error('Please enter a valid mobile number (6 to 15 digits).');
      }
      return true;
    }),
];

const verifyOtpValidator = [
  ...sendOtpValidator,
  body('otp')
    .trim()
    .matches(/^\d{6}$/)
    .withMessage('Please enter a valid 6-digit OTP.'),
  body('fullName')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('Full name must be 2 to 120 characters.'),
];

const adminLoginValidator = [
  body('email').trim().isEmail().normalizeEmail().withMessage('Please enter a valid admin email address.'),
  body('password').notEmpty().withMessage('Admin password is required.'),
];

const registerValidator = [
  body('fullName').trim().isLength({ min: 2, max: 120 }).withMessage('Full name must be 2 to 120 characters.'),
  body('email').trim().isEmail().normalizeEmail().withMessage('Please provide a valid email address.'),
  body('phone')
    .trim()
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Please enter a valid 10-digit Indian mobile number.'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long.'),
];

const loginValidator = [
  body('email').trim().isEmail().normalizeEmail().withMessage('Please enter a valid email address.'),
  body('password').notEmpty().withMessage('Password is required.'),
];

const forgotPasswordValidator = [
  body('email').trim().isEmail().normalizeEmail().withMessage('Please enter a valid email address.'),
];

const resetPasswordValidator = [
  body('token').notEmpty().withMessage('Reset token is required.'),
  body('password').isLength({ min: 6 }).withMessage('New password must be at least 6 characters long.'),
];

const updateProfileValidator = [
  body('fullName').optional().trim().isLength({ min: 2, max: 120 }).withMessage('Full name must be 2 to 120 chars.'),
  body('email').optional({ checkFalsy: true }).trim().isEmail().normalizeEmail().withMessage('Please enter a valid email.'),
  body('phone')
    .optional()
    .trim()
    .matches(/^\d{6,15}$/)
    .withMessage('Please enter a valid mobile number.'),
  body('pincode')
    .optional({ checkFalsy: true })
    .matches(/^\d{6}$/)
    .withMessage('Pincode must be 6 digits.'),
];

module.exports = {
  sendOtpValidator,
  verifyOtpValidator,
  adminLoginValidator,
  registerValidator,
  loginValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  updateProfileValidator,
};
