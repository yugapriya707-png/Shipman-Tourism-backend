const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { authLimiter, otpSendLimiter, otpVerifyLimiter } = require('../middleware/rateLimiter');
const validate = require('../middleware/validate');
const {
  sendOtpValidator,
  verifyOtpValidator,
  adminLoginValidator,
  registerValidator,
  loginValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  updateProfileValidator,
} = require('../validators/authValidators');

// Mobile OTP Authentication (Users)
router.post('/send-otp', otpSendLimiter, sendOtpValidator, validate, authController.sendOtp);
router.post('/verify-otp', otpVerifyLimiter, verifyOtpValidator, validate, authController.verifyOtp);

// Exclusive Admin Email + Password Authentication
router.post('/admin-login', authLimiter, adminLoginValidator, validate, authController.adminLogin);

// Legacy & Profile Endpoints
router.post('/register', authLimiter, registerValidator, validate, authController.register);
router.post('/login', authLimiter, loginValidator, validate, authController.login);
router.post('/logout', authController.logout);
router.post('/forgot-password', authLimiter, forgotPasswordValidator, validate, authController.forgotPassword);
router.post('/reset-password', authLimiter, resetPasswordValidator, validate, authController.resetPassword);

router.get('/me', authenticate, authController.getMe);
router.put('/profile', authenticate, updateProfileValidator, validate, authController.updateProfile);
router.put('/notifications/:id/read', authenticate, authController.markNotificationRead);

module.exports = router;
